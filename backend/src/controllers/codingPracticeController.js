/**
 * Coding Practice Controller
 * 
 * Handles all coding practice endpoints:
 * 1. Problem generation (AI)
 * 2. Problem retrieval
 * 3. Code submission
 * 4. Code execution (Piston)
 * 5. Scoring (rule-based)
 * 6. Feedback generation (AI)
 * 7. Progress tracking
 */

const { randomUUID } = require('crypto');
const { supabaseAdmin } = require('../config/supabase');
const codingPracticeAI = require('../services/codingPracticeAI');
const judge0Service = require('../services/judge0Service');
const scoringService = require('../services/scoringService');
const { sendEmail } = require('../services/emailService');

class CodingPracticeController {
    /**
     * Generate a new coding problem based on role
     * POST /api/coding-practice/generate-problem
     */
    async generateProblem(req, res) {
        const { role, competitionType, difficulty, category } = req.body;
        const userId = req.user.id;

        if (!role) {
            return res.status(400).json({ success: false, error: 'Role is required' });
        }

        try {
            // Step 1: Generate problem using AI
            console.log(`Generating problem for role: ${role}, difficulty: ${difficulty || 'Any'}`);

            const problemData = await codingPracticeAI.generateProblem({
                role,
                competitionType: competitionType || 'General',
                difficulty: difficulty || 'Medium',
                category: category || null
            });

            // Step 2: Store problem in database (FROZEN)
            const problemId = `CP-${Date.now()}-${randomUUID().replace(/-/g, '').slice(0, 8)}`;

            const { data: problem, error: problemError } = await supabaseAdmin
                .from('coding_problems')
                .insert({
                    problem_id: problemId,
                    role,
                    competition_type: competitionType || 'General',
                    title: problemData.title,
                    description: problemData.description,
                    difficulty: problemData.difficulty,
                    category: problemData.category,
                    input_format: problemData.inputFormat,
                    output_format: problemData.outputFormat,
                    constraints: problemData.constraints,
                    time_limit: problemData.timeLimit,
                    memory_limit: problemData.memoryLimit,
                    created_by: userId,
                    is_frozen: true,
                    is_active: true
                })
                .select()
                .single();

            if (problemError) {
                throw problemError;
            }

            // Step 3: Store test cases
            const allTestCases = [
                ...problemData.sampleTestCases.map((tc, idx) => ({
                    problem_id: problemId,
                    input: tc.input,
                    expected_output: tc.output,
                    is_public: true,
                    is_sample: true,
                    test_case_number: idx + 1
                })),
                ...problemData.publicTestCases.map((tc, idx) => ({
                    problem_id: problemId,
                    input: tc.input,
                    expected_output: tc.output,
                    is_public: true,
                    is_sample: false,
                    test_case_number: problemData.sampleTestCases.length + idx + 1
                })),
                ...problemData.privateTestCases.map((tc, idx) => ({
                    problem_id: problemId,
                    input: tc.input,
                    expected_output: tc.output,
                    is_public: false,
                    is_sample: false,
                    test_case_number: problemData.sampleTestCases.length + problemData.publicTestCases.length + idx + 1
                }))
            ];

            const { error: testCasesError } = await supabaseAdmin
                .from('coding_test_cases')
                .insert(allTestCases);

            if (testCasesError) {
                throw testCasesError;
            }

            // Step 4: Return problem with public test cases only
            const { data: publicTestCases, error: testCasesQueryError } = await supabaseAdmin
                .from('coding_test_cases')
                .select('id, input, expected_output, test_case_number, is_sample')
                .eq('problem_id', problemId)
                .eq('is_public', true)
                .order('test_case_number');

            if (testCasesQueryError) {
                throw testCasesQueryError;
            }

            res.status(201).json({
                success: true,
                problem: {
                    ...problem,
                    publicTestCases,
                    hints: problemData.hints,
                    topics: problemData.topics,
                    starterCode: problemData.starterCode
                }
            });
        } catch (error) {
            console.error('Problem generation error:', error);
            console.error('Error stack:', error.stack);
            console.error('Error details:', JSON.stringify(error, null, 2));
            res.status(500).json({
                success: false,
                error: 'Failed to generate problem',
                details: error.message
            });
        }
    }

    /**
     * Get a specific problem by ID
     * GET /api/coding-practice/problems/:problemId
     */
    async getProblem(req, res) {
        const { problemId } = req.params;

        try {
            const { data: problem, error: problemError } = await supabaseAdmin
                .from('coding_problems')
                .select('*')
                .eq('problem_id', problemId)
                .eq('is_active', true)
                .single();

            if (problemError || !problem) {
                return res.status(404).json({ success: false, error: 'Problem not found' });
            }

            // Get public test cases only
            const { data: testCases, error: testCasesError } = await supabaseAdmin
                .from('coding_test_cases')
                .select('id, input, expected_output, test_case_number, is_sample')
                .eq('problem_id', problemId)
                .eq('is_public', true)
                .order('test_case_number');

            if (testCasesError) {
                throw testCasesError;
            }

            res.json({
                success: true,
                problem: {
                    ...problem,
                    publicTestCases: testCases || []
                }
            });
        } catch (error) {
            console.error('Get problem error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to retrieve problem',
                details: error.message
            });
        }
    }

    /**
     * Get all problems (optionally filtered)
     * GET /api/coding-practice/problems
     */
    async getProblems(req, res) {
        const { role, difficulty, category, limit = 20, offset = 0 } = req.query;
        const userId = req.user.id;

        try {
            let query = supabaseAdmin
                .from('coding_problems')
                .select('*')
                .eq('is_active', true);

            if (role) {
                query = query.eq('role', role);
            }
            if (difficulty) {
                query = query.eq('difficulty', difficulty);
            }
            if (category) {
                query = query.eq('category', category);
            }

            const { data: problems, error } = await query
                .order('created_at', { ascending: false })
                .range(offset, offset + limit - 1);

            if (error) {
                throw error;
            }

            // Fetch user's submissions for these problems to determine status
            if (problems && problems.length > 0) {
                const problemIds = problems.map(p => p.problem_id);
                const { data: submissions, error: subError } = await supabaseAdmin
                    .from('coding_submissions')
                    .select('problem_id, status, score, submission_id, submitted_at')
                    .eq('user_id', userId)
                    .in('problem_id', problemIds)
                    .order('score', { ascending: false });

                if (subError) {
                    console.error("Error fetching submissions:", subError);
                }

                // console.log(`Debug: User ${userId} - Submissions found: ${submissions?.length ?? 0}`);

                // Merge submission info
                const problemsWithStatus = problems.map(p => {
                    // Find best submission (highest score)
                    const userSubs = submissions ? submissions.filter(s => s.problem_id === p.problem_id) : [];
                    const bestSub = userSubs.length > 0 ? userSubs[0] : null;
                    // Find latest submission (most recent)
                    const latestSub = userSubs.sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at))[0];

                    return {
                        ...p,
                        attempted: userSubs.length > 0,
                        userStatus: bestSub ? bestSub.status : null,
                        userScore: bestSub ? bestSub.score : null,
                        lastSubmissionId: latestSub ? latestSub.submission_id : null
                    };
                });

                return res.json({
                    success: true,
                    problems: problemsWithStatus,
                    total: problemsWithStatus.length
                });
            }

            res.json({
                success: true,
                problems: [],
                total: 0
            });
        } catch (error) {
            console.error('Get problems error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to retrieve problems',
                details: error.message
            });
        }
    }

    /**
     * Delete user's history for a specific problem
     * DELETE /api/coding-practice/problems/:problemId/history
     */
    async deleteProblemHistory(req, res) {
        const { problemId } = req.params;
        const userId = req.user.id;

        try {
            // Delete all submissions for this problem and user
            const { error } = await supabaseAdmin
                .from('coding_submissions')
                .delete()
                .eq('user_id', userId)
                .eq('problem_id', problemId);

            if (error) throw error;

            res.json({ success: true, message: 'Problem history deleted' });
        } catch (error) {
            console.error('Delete history error:', error);
            res.status(500).json({ success: false, error: 'Failed to delete history' });
        }
    }

    /**
     * Delete a problem generated by the user
     * DELETE /api/coding-practice/problems/:problemId
     */
    async deleteProblem(req, res) {
        const { problemId } = req.params;
        const userId = req.user.id;

        try {
            // Delete the problem if created by the user
            const { error } = await supabaseAdmin
                .from('coding_problems')
                .delete()
                .eq('problem_id', problemId)
                .eq('created_by', userId);

            if (error) throw error;

            res.json({ success: true, message: 'Problem deleted' });
        } catch (error) {
            console.error('Delete problem error:', error);
            res.status(500).json({ success: false, error: 'Failed to delete problem' });
        }
    }

    /**
     * Submit code for evaluation
     * POST /api/coding-practice/submit
     */
    async submitCode(req, res) {
        const { problemId, code, language } = req.body;
        const userId = req.user.id;

        if (!problemId || !code || !language) {
            return res.status(400).json({
                error: 'Problem ID, code, and language are required'
            });
        }

        try {
            // Step 1: Get problem details
            const { data: problem, error: problemError } = await supabaseAdmin
                .from('coding_problems')
                .select('*')
                .eq('problem_id', problemId)
                .eq('is_active', true)
                .single();

            if (problemError || !problem) {
                return res.status(404).json({ success: false, error: 'Problem not found' });
            }

            // Step 2: Validate language support
            if (!judge0Service.isLanguageSupported(language)) {
                return res.status(400).json({
                    success: false,
                    error: `Language "${language}" is not supported`,
                    supportedLanguages: judge0Service.getSupportedLanguages()
                });
            }

            // Step 3: Get attempt number
            const { data: submissions, error: countError } = await supabaseAdmin
                .from('coding_submissions')
                .select('id', { count: 'exact' })
                .eq('user_id', userId)
                .eq('problem_id', problemId);

            if (countError) {
                throw countError;
            }

            const attemptNumber = (submissions?.length || 0) + 1;

            // Step 4: Create submission record
            const submissionId = `SUB-${Date.now()}-${randomUUID().replace(/-/g, '').slice(0, 8)}`;

            const { error: insertError } = await supabaseAdmin
                .from('coding_submissions')
                .insert({
                    submission_id: submissionId,
                    user_id: userId,
                    problem_id: problemId,
                    language,
                    code,
                    status: 'Pending',
                    attempt_number: attemptNumber
                });

            // Step 5: Return submission ID immediately (async processing)
            res.status(202).json({
                success: true,
                submissionId,
                message: 'Submission received and being evaluated',
                attemptNumber
            });

            // Step 6: Process submission asynchronously
            this._processSubmission({
                submissionId,
                problemId,
                code,
                language,
                timeLimit: problem.time_limit,
                memoryLimit: problem.memory_limit
            }).catch(err => {
                console.error('Submission processing error:', err);
            });

        } catch (error) {
            console.error('Submit code error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to submit code',
                details: error.message
            });
        }
    }

    /**
     * Process submission asynchronously
     * @private
     */
    async _processSubmission({ submissionId, problemId, code, language, timeLimit, memoryLimit }) {
        try {
            // Step 1: Update status to Running
            await supabaseAdmin
                .from('coding_submissions')
                .update({ status: 'Running' })
                .eq('submission_id', submissionId);

            // Step 2: Get ALL test cases (public + private)
            const { data: testCasesData, error: testCasesError } = await supabaseAdmin
                .from('coding_test_cases')
                .select('*')
                .eq('problem_id', problemId)
                .order('test_case_number');

            if (testCasesError) {
                throw testCasesError;
            }

            const testCases = (testCasesData || []).map(tc => ({
                id: tc.id,
                input: tc.input,
                expectedOutput: tc.expected_output,
                timeLimit: tc.time_limit || timeLimit,
                memoryLimit: tc.memory_limit || memoryLimit,
                weight: tc.weight || 1
            }));

            // Step 3: Execute code against all test cases using Judge0
            const executionResults = await judge0Service.executeCodeBatch({
                code,
                language,
                testCases
            });

            // Step 4: Store test results
            const testResultsToInsert = executionResults.map((result, i) => ({
                submission_id: submissionId,
                test_case_id: testCases[i].id,
                status: result.status,
                actual_output: result.actualOutput,
                expected_output: result.expectedOutput,
                execution_time: result.executionTime,
                memory_used: result.memoryUsed,
                error_message: result.errorMessage,
                compile_output: result.compileOutput,
                points_earned: result.isCorrect ? testCases[i].weight : 0,
                points_possible: testCases[i].weight
            }));

            const { error: testResultsError } = await supabaseAdmin
                .from('coding_test_results')
                .insert(testResultsToInsert);

            if (testResultsError) {
                throw testResultsError;
            }

            // Step 5: Calculate score using rule-based algorithm
            const scoreResult = scoringService.calculateScore({
                testResults: executionResults,
                timeLimit,
                memoryLimit,
                testCaseWeights: testCases.map(tc => tc.weight)
            });

            // Step 6: Update submission with results
            const { error: updateError } = await supabaseAdmin
                .from('coding_submissions')
                .update({
                    status: 'Completed',
                    total_test_cases: scoreResult.metrics.totalTests,
                    passed_test_cases: scoreResult.metrics.passedTests,
                    failed_test_cases: scoreResult.metrics.failedTests,
                    score: scoreResult.finalScore,
                    avg_execution_time: scoreResult.metrics.avgExecutionTime,
                    max_execution_time: scoreResult.metrics.maxExecutionTime,
                    avg_memory_used: scoreResult.metrics.avgMemoryUsed,
                    max_memory_used: scoreResult.metrics.maxMemoryUsed,
                    evaluated_at: new Date().toISOString()
                })
                .eq('submission_id', submissionId);

            if (updateError) {
                throw updateError;
            }

            console.log(`Submission ${submissionId} completed with score: ${scoreResult.finalScore}/100`);

            // Send coding submission email
            try {
                const { data: submission } = await supabaseAdmin
                    .from('coding_submissions')
                    .select('user_id, problem_id')
                    .eq('submission_id', submissionId)
                    .single();

                if (submission && submission.user_id) {
                    const { data: user } = await supabaseAdmin
                        .from('users')
                        .select('email, full_name')
                        .eq('id', submission.user_id)
                        .single();

                    const { data: problem } = await supabaseAdmin
                        .from('coding_problems')
                        .select('title, difficulty')
                        .eq('problem_id', submission.problem_id)
                        .single();

                    if (user && problem) {
                        await sendEmail(user.email, 'codingSubmission', {
                            userName: user.full_name,
                            problemTitle: problem.title,
                            difficulty: problem.difficulty || 'Medium',
                            score: scoreResult.finalScore,
                            testsPassed: scoreResult.metrics.passedTests,
                            totalTests: scoreResult.metrics.totalTests,
                            executionTime: scoreResult.metrics.avgExecutionTime,
                            language: language,
                            status: scoreResult.finalScore >= 70 ? 'Accepted' : 'Needs Improvement'
                        });
                        console.log(`✓ Coding submission email sent to ${user.email}`);
                    }
                }
            } catch (emailError) {
                console.error('Failed to send coding submission email:', emailError);
            }

        } catch (error) {
            console.error('Submission processing error:', error);

            // Update submission status to Error
            await supabaseAdmin
                .from('coding_submissions')
                .update({ status: 'Error' })
                .eq('submission_id', submissionId);
        }
    }

    /**
     * Get submission status and results
     * GET /api/coding-practice/submissions/:submissionId
     */
    async getSubmissionResults(req, res) {
        const { submissionId } = req.params;
        const userId = req.user.id;

        try {
            // Get submission
            const { data: submission, error: submissionError } = await supabaseAdmin
                .from('coding_submissions')
                .select('*')
                .eq('submission_id', submissionId)
                .eq('user_id', userId)
                .single();

            if (submissionError || !submission) {
                return res.status(404).json({ success: false, error: 'Submission not found' });
            }

            // Get test results with test case details
            const { data: testResults, error: testResultsError } = await supabaseAdmin
                .from('coding_test_results')
                .select(`
                    *,
                    coding_test_cases (
                        is_public,
                        is_sample,
                        test_case_number
                    )
                `)
                .eq('submission_id', submissionId)
                .order('coding_test_cases(test_case_number)');

            if (testResultsError) {
                throw testResultsError;
            }

            // Filter test results: show details for public, hide for private
            const filteredResults = (testResults || []).map(result => {
                const testCase = result.coding_test_cases;
                if (testCase && testCase.is_public) {
                    return { ...result, ...testCase };  // Show full details
                } else {
                    // Hide actual/expected output for private tests
                    return {
                        test_case_number: testCase?.test_case_number,
                        status: result.status,
                        is_public: false
                    };
                }
            });

            res.json({
                success: true,
                submission: {
                    ...submission,
                    testResults: filteredResults
                }
            });
        } catch (error) {
            console.error('Get submission error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to retrieve submission',
                details: error.message
            });
        }
    }

    /**
     * Generate AI feedback for a submission
     * POST /api/coding-practice/submissions/:submissionId/feedback
     */
    async generateFeedback(req, res) {
        const { submissionId } = req.params;
        const userId = req.user.id;

        try {
            // Get submission with problem details
            const { data: submission, error: submissionError } = await supabaseAdmin
                .from('coding_submissions')
                .select(`
                    *,
                    coding_problems (
                        title,
                        description,
                        difficulty
                    )
                `)
                .eq('submission_id', submissionId)
                .eq('user_id', userId)
                .single();

            if (submissionError || !submission) {
                return res.status(404).json({ success: false, error: 'Submission not found' });
            }

            if (submission.status !== 'Completed') {
                return res.status(400).json({ success: false, error: 'Submission not yet evaluated' });
            }

            // Check if feedback already exists
            const { data: existingFeedback, error: feedbackError } = await supabaseAdmin
                .from('coding_ai_feedback')
                .select('*')
                .eq('submission_id', submissionId)
                .single();

            if (existingFeedback && !feedbackError) {
                return res.json({
                    success: true,
                    feedback: existingFeedback
                });
            }

            // Get test results
            const { data: testResults, error: testResultsError } = await supabaseAdmin
                .from('coding_test_results')
                .select('*')
                .eq('submission_id', submissionId);

            if (testResultsError) {
                throw testResultsError;
            }

            // Generate AI feedback
            const feedbackData = await codingPracticeAI.generateFeedback({
                problem: {
                    title: submission.coding_problems?.title,
                    description: submission.coding_problems?.description
                },
                code: submission.code,
                language: submission.language,
                testResults: testResults || [],
                score: submission.score
            });

            // Store feedback
            const { data: feedback, error: insertError } = await supabaseAdmin
                .from('coding_ai_feedback')
                .insert({
                    submission_id: submissionId,
                    overall_analysis: feedbackData.overallAnalysis,
                    correctness_feedback: feedbackData.correctnessFeedback,
                    optimization_suggestions: feedbackData.optimizationSuggestions,
                    best_practices: feedbackData.bestPractices,
                    edge_cases_missed: feedbackData.edgeCasesMissed,
                    strengths: JSON.stringify(feedbackData.strengths),
                    weaknesses: JSON.stringify(feedbackData.weaknesses),
                    recommended_topics: JSON.stringify(feedbackData.recommendedTopics)
                })
                .select()
                .single();

            if (insertError) {
                throw insertError;
            }

            // Mark feedback as generated
            await supabaseAdmin
                .from('coding_submissions')
                .update({ ai_feedback_generated: true })
                .eq('submission_id', submissionId);

            res.json({
                success: true,
                feedback
            });
        } catch (error) {
            console.error('Generate feedback error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to generate feedback',
                details: error.message
            });
        }
    }

    /**
     * Get user's coding progress
     * GET /api/coding-practice/progress
     */
    async getProgress(req, res) {
        const userId = req.user.id;

        try {
            // Check if user profile exists first
            const { data: userProfile, error: profileError } = await supabaseAdmin
                .from('user_profiles')
                .select('id')
                .eq('id', userId)
                .single();

            if (profileError && profileError.code !== 'PGRST116') {
                throw profileError;
            }

            if (!userProfile) {
                // User profile doesn't exist yet - return empty progress
                return res.json({
                    success: true,
                    progress: {
                        user_id: userId,
                        total_problems_attempted: 0,
                        total_problems_solved: 0,
                        total_submissions: 0,
                        average_score: 0,
                        coding_readiness_score: 0
                    },
                    message: 'Complete your profile to track coding progress'
                });
            }

            const { data: progress, error: progressError } = await supabaseAdmin
                .from('user_coding_progress')
                .select('*')
                .eq('user_id', userId)
                .single();

            if (progressError && progressError.code !== 'PGRST116') {
                throw progressError;
            }

            if (!progress) {
                // Create initial progress record
                const { data: newProgress, error: insertError } = await supabaseAdmin
                    .from('user_coding_progress')
                    .insert({ user_id: userId })
                    .select()
                    .single();

                if (insertError) {
                    // If foreign key constraint, return empty data
                    if (insertError.code === '23503') {
                        return res.json({
                            success: true,
                            progress: {
                                user_id: userId,
                                total_problems_attempted: 0,
                                total_problems_solved: 0,
                                total_submissions: 0,
                                average_score: 0,
                                coding_readiness_score: 0
                            },
                            message: 'Complete your profile to track coding progress'
                        });
                    }
                    throw insertError;
                }

                return res.json({
                    success: true,
                    progress: newProgress || {
                        user_id: userId,
                        total_problems_attempted: 0,
                        total_problems_solved: 0,
                        total_submissions: 0,
                        average_score: 0,
                        coding_readiness_score: 0
                    }
                });
            }

            res.json({
                success: true,
                progress
            });
        } catch (error) {
            console.error('Get progress error:', error);
            
            // Return empty progress instead of error for better UX
            res.json({
                success: true,
                progress: {
                    user_id: userId,
                    total_problems_attempted: 0,
                    total_problems_solved: 0,
                    total_submissions: 0,
                    average_score: 0,
                    coding_readiness_score: 0
                },
                message: 'Unable to load progress at this time'
            });
        }
    }

    /**
     * Get supported programming languages
     * GET /api/coding-practice/languages
     */
    async getSupportedLanguages(req, res) {
        try {
            const languages = judge0Service.getSupportedLanguages();

            res.json({
                success: true,
                languages
            });
        } catch (error) {
            console.error('Get languages error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to retrieve languages',
                details: error.message
            });
        }
    }
}

module.exports = new CodingPracticeController();

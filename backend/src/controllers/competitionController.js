const { supabaseAdmin } = require('../config/supabase');
const { groq } = require('../config/groq');
const { v4: uuidv4 } = require('uuid');
const { sendEmail, sendBulkEmails } = require('../services/emailService');
const { emitAdminEvent } = require('../services/adminEvents');

const generateSectionContent = async (section) => {
    try {
        if (!groq) return [];

        const isCodingProblem = section.type === 'Coding' && section.codingSubType === 'problems';
        const isCodingQuiz = section.type === 'Coding' && section.codingSubType === 'quiz';
        const isMixedDifficulty = section.difficulty === 'Mixed';

        let typeContext = section.type;
        if (isCodingQuiz) typeContext = "Coding Theory (MCQ)";
        if (isCodingProblem) typeContext = "Hands-on Coding Challenges";

        const prompt = `Generate ${section.count} ${section.difficulty} level ${typeContext} interview questions/problems about "${section.topics || 'general'}".
        
        ${isMixedDifficulty ? "Since difficulty is Mixed, please generate a distribution of Easy (30%), Medium (40%), and Hard (30%) questions." : ""}
        
        RETURN THE DATA AS A JSON OBJECT WITH A KEY CALLED "questions".
        
        ${isCodingProblem ? `
        For Coding Problems, follow this structure:
        {
          "questions": [
            {
                "title": "Problem Title",
                "description": "Full description of the logic and requirements...",
                "constraints": "Time/Space constraints",
                "sample_input": "...",
                "sample_output": "...",
                "test_cases": [{"input": "...", "output": "..."}],
                "difficulty": "Easy/Medium/Hard",
                "marks": 10
            }
          ]
        }
        ` : `
        For MCQs (Aptitude/Logical/Coding Quiz), follow this structure:
        {
          "questions": [
            {
                "question_text": "The question string",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct_option": 0,
                "explanation": "Why it is correct",
                "difficulty": "Easy/Medium/Hard",
                "marks": 1
            }
          ]
        }
        `}
        
        Ensure valid JSON. No markdown ticks.`;

        const completion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.7,
            response_format: { type: 'json_object' }
        });

        const content = completion.choices[0]?.message?.content;
        console.log("RAW AI CONTENT:", content);

        const parsed = JSON.parse(content);

        // Handle variations in AI response structure
        let questions = [];
        if (Array.isArray(parsed)) questions = parsed;
        else if (parsed.items) questions = parsed.items;
        else if (parsed.questions) questions = parsed.questions;
        else if (parsed.problems) questions = parsed.problems;
        else if (parsed.data) questions = parsed.data;
        else if (typeof parsed === 'object' && Object.keys(parsed).length === 1) {
            // If it's an object with one key that is an array, use that
            const firstKey = Object.keys(parsed)[0];
            if (Array.isArray(parsed[firstKey])) questions = parsed[firstKey];
        }

        return questions;

    } catch (e) {
        console.error("AI Generation Error:", e);
        return []; // Return empty on failure so competition creation doesn't fail entirely
    }
};

const createCompetition = async (req, res) => {
    try {
        const { title, type, startDate, endDate, sections } = req.body;

        // 1. Insert Competition
        const { data: competitionData, error: compError } = await supabaseAdmin
            .from('competitions')
            .insert({
                title,
                type,
                start_date: startDate,
                end_date: endDate,
                status: 'draft' // Initial status is draft
            })
            .select()
            .single();

        if (compError) throw compError;

        const compId = competitionData.id;

        // 2. Insert Sections
        if (sections && sections.length > 0) {
            const sectionsToInsert = sections.map((section, i) => ({
                competition_id: compId,
                section_order: i + 1,
                type: section.type,
                question_count: section.count,
                difficulty: section.difficulty,
                duration: section.duration || 30,
                // Store coding sub type in topics as a workaround if it exists
                topics: section.type === 'Coding'
                    ? `MODE:${section.codingSubType || 'quiz'}|${section.topics || ''}`
                    : section.topics
            }));

            const { error: sectionError } = await supabaseAdmin
                .from('competition_sections')
                .insert(sectionsToInsert);

            if (sectionError) throw sectionError;
        }

        emitAdminEvent('competition-created', {
            competitionId: competitionData.id,
            title: competitionData.title
        });

        res.status(201).json({
            success: true,
            message: "Competition created successfully. Proceed to generate content.",
            data: competitionData
        });

    } catch (error) {
        console.error('Error creating competition:', error);
        res.status(500).json({
            success: false,
            message: "Failed to create competition",
            error: error.message,
            stack: error.stack // Added for better debugging
        });
    }
};

const getCompetitions = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { status, type, limit, offset = 0 } = req.query;

        // Build query
        let query = supabaseAdmin
            .from('competitions')
            .select(`
                *,
                sections:competition_sections(count)
            `, { count: 'exact' });

        // Apply filters
        if (status) {
            query = query.eq('status', status);
        }
        if (type) {
            query = query.eq('type', type);
        }

        query = query.order('created_at', { ascending: false });

        if (limit) {
            query = query.range(offset, offset + parseInt(limit) - 1);
        }

        const { data: competitions, error, count } = await query;

        if (error) throw error;

        // Get registration counts for each competition
        const competitionIds = competitions.map(c => c.id);
        const { data: registrationCounts } = await supabaseAdmin
            .from('competition_registrations')
            .select('competition_id')
            .in('competition_id', competitionIds)
            .eq('status', 'registered');

        // Count registrations per competition
        const countMap = {};
        registrationCounts?.forEach(reg => {
            countMap[reg.competition_id] = (countMap[reg.competition_id] || 0) + 1;
        });

        // If user is logged in, check their registration status
        let userRegistrations = {};
        if (userId) {
            const { data: userRegs } = await supabaseAdmin
                .from('competition_registrations')
                .select('competition_id, status')
                .eq('user_id', userId)
                .in('competition_id', competitionIds);

            userRegs?.forEach(reg => {
                userRegistrations[reg.competition_id] = reg.status;
            });
        }

        // Enhance competitions with counts and user registration status
        const enhancedCompetitions = competitions.map(comp => ({
            ...comp,
            registeredCount: countMap[comp.id] || 0,
            sectionCount: comp.sections?.[0]?.count || 0,
            userRegistrationStatus: userRegistrations[comp.id] || null,
            isRegistered: userRegistrations[comp.id] === 'registered',
            canRegister: comp.status === 'registration_open' && 
                        (!comp.max_participants || (countMap[comp.id] || 0) < comp.max_participants) &&
                        !userRegistrations[comp.id]
        }));

        res.status(200).json({
            success: true,
            data: enhancedCompetitions,
            pagination: limit ? {
                total: count,
                limit: parseInt(limit),
                offset: parseInt(offset)
            } : null
        });
    } catch (error) {
        console.error('Error fetching competitions:', error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch competitions",
            error: error.message
        });
    }
};

const getCompetitionById = async (req, res) => {
    try {
        const { id } = req.params;

        // Fetch competition with sections
        const { data: competition, error: compError } = await supabaseAdmin
            .from('competitions')
            .select(`
                *,
                sections:competition_sections(*)
            `)
            .eq('id', id)
            .single();

        if (compError) throw compError;

        // Fetch questions for generated sections
        const { data: questions, error: qError } = await supabaseAdmin
            .from('competition_questions')
            .select('*')
            .eq('competition_id', id);

        if (qError) throw qError;

        // Link questions to their respective sections
        const formattedSections = competition.sections.map(sec => {
            const sectionQuestions = questions.filter(q => q.section_id === sec.id);

            // Parse coding sub type from topics workaround
            let codingSubType = 'quiz';
            let actualTopics = sec.topics;

            if (sec.type === 'Coding' && sec.topics && sec.topics.startsWith('MODE:')) {
                const parts = sec.topics.split('|');
                codingSubType = parts[0].replace('MODE:', '');
                actualTopics = parts.slice(1).join('|');
            }

            return {
                ...sec,
                isGenerated: sectionQuestions.length > 0, // Infer generation from questions
                codingSubType: codingSubType,
                topics: actualTopics,
                count: sec.question_count,
                questions: sectionQuestions.map(q => ({
                    id: q.id,
                    question: q.question_text,
                    title: q.question_text,
                    description: q.coding_problem_statement,
                    options: q.options,
                    correctAnswer: q.options ? q.options[q.correct_option] : null,
                    explanation: q.explanation,
                    sampleInput: q.sample_input,
                    sampleOutput: q.sample_output,
                    testCases: q.test_cases
                }))
            };
        });

        res.status(200).json({
            success: true,
            data: {
                ...competition,
                startDate: competition.start_date,
                endDate: competition.end_date,
                sections: formattedSections
            }
        });

    } catch (error) {
        console.error('Error fetching competition details:', error);
        res.status(404).json({
            success: false,
            message: "Competition not found",
            error: error.message
        });
    }
};

const generateSectionQuestions = async (req, res) => {
    try {
        const { compId, sectionId } = req.params;
        console.log(`Starting generation for Comp: ${compId}, Section: ${sectionId}`);

        // 1. Get section details
        const { data: section, error: secError } = await supabaseAdmin
            .from('competition_sections')
            .select('*')
            .eq('id', sectionId)
            .single();

        if (secError || !section) {
            console.error('Section fetch error:', secError);
            throw new Error("Section not found");
        }

        console.log('Section found:', section.type);

        // 2. Call AI generate function
        let codingSubType = 'quiz';
        let actualTopics = section.topics;

        if (section.type === 'Coding' && section.topics && section.topics.startsWith('MODE:')) {
            const parts = section.topics.split('|');
            codingSubType = parts[0].replace('MODE:', '');
            actualTopics = parts.slice(1).join('|');
        }

        const aiRequestObj = {
            type: section.type,
            count: section.question_count,
            difficulty: section.difficulty,
            topics: actualTopics,
            codingSubType: codingSubType
        };

        console.log('Requesting AI content with:', aiRequestObj);
        const questions = await generateSectionContent(aiRequestObj);
        console.log(`AI returned ${questions?.length || 0} questions`);

        if (questions.length > 0) {
            const formattedQuestions = questions.map(q => ({
                competition_id: compId,
                section_id: sectionId,
                question_text: q.question_text || q.title || "Question",
                type: section.type === 'Coding' ? 'CODING' : 'MCQ',
                options: q.options || null,
                correct_option: q.correct_option !== undefined ? q.correct_option : 0,
                explanation: q.explanation || "",
                coding_problem_statement: q.coding_problem_statement || q.description || null,
                constraints: q.constraints || null,
                sample_input: q.sample_input || null,
                sample_output: q.sample_output || null,
                test_cases: q.test_cases || null,
                marks: q.marks || (section.type === 'Coding' ? 10 : 1),
                difficulty: q.difficulty || section.difficulty
            }));

            // 3. Clear existing questions for this section if any (re-generation support)
            await supabaseAdmin
                .from('competition_questions')
                .delete()
                .eq('section_id', sectionId);

            // 4. Insert new questions
            const { error: qError } = await supabaseAdmin
                .from('competition_questions')
                .insert(formattedQuestions);

            if (qError) throw qError;

            // Note: is_generated column removed as it's not in the schema. 
            // We infer generation status from the existence of questions.
        }

        res.status(200).json({
            success: true,
            message: `Successfully generated ${questions.length} questions for ${section.type}`
        });

    } catch (error) {
        console.error('Generation Endpoint Error:', error);
        res.status(500).json({
            success: false,
            message: "AI Generation failed",
            error: error.message,
            stack: error.stack
        });
    }
};

const publishCompetition = async (req, res) => {
    try {
        const { compId } = req.params;

        const { error } = await supabaseAdmin
            .from('competitions')
            .update({ status: 'active' })
            .eq('id', compId);

        if (error) throw error;

        emitAdminEvent('competition-published', { competitionId: compId });

        res.status(200).json({
            success: true,
            message: "Competition is now live"
        });
    } catch (error) {
        console.error('Publishing Error:', error);
        res.status(500).json({
            success: false,
            message: "Failed to publish competition"
        });
    }
};

const submitCompetition = async (req, res) => {
    try {
        const { compId } = req.params;
        const { answers, timeTaken } = req.body;
        const userId = req.user.id;

        console.log(`[Submission] Starting submission for user: ${userId}, competition: ${compId}`);
        console.log(`[Submission] Answers received:`, JSON.stringify(answers));
        console.log(`[Submission] Time taken: ${timeTaken}s`);

        // 1. Fetch all questions for this competition to grade
        const { data: questions, error: qError } = await supabaseAdmin
            .from('competition_questions')
            .select('*')
            .eq('competition_id', compId);

        if (qError) throw qError;

        let totalScore = 0;
        let totalPossibleScore = 0;
        const processedAnswers = {};

        // 2. Grade each answer
        questions.forEach(q => {
            const userAnswer = answers[q.id];
            let qScore = 0;
            const marks = q.marks || (q.type === 'CODING' ? 10 : 1);
            totalPossibleScore += marks;

            if (userAnswer !== undefined && userAnswer !== null) {
                if (q.type === 'MCQ') {
                    // Simple MCQ grading
                    if (parseInt(userAnswer) === q.correct_option) {
                        qScore = marks;
                    }
                } else if (q.type === 'CODING') {
                    // For now, if there's any answer (even if not graded by backend yet), we can give baseline marks or wait
                    // In a real system, we'd run test cases here or on save
                    // For this implementation, we assume if they submitted something that passes basic logic (placeholder)
                    if (userAnswer && typeof userAnswer === 'object' && userAnswer.status === 'Accepted') {
                        qScore = marks;
                    } else if (userAnswer && typeof userAnswer === 'string' && userAnswer.length > 0) {
                        // If it's a raw string (old format or simple save), give 50% for effort if not graded
                        qScore = Math.floor(marks * 0.5);
                    }
                }
            }

            processedAnswers[q.id] = {
                answer: userAnswer,
                score: qScore,
                type: q.type
            };
            totalScore += qScore;
        });

        // 3. Store submission in database
        const { data: submission, error: subError } = await supabaseAdmin
            .from('competition_submissions')
            .upsert({
                competition_id: compId,
                user_id: userId,
                answers: processedAnswers,
                total_score: totalScore,
                status: 'completed',
                submitted_at: new Date().toISOString(),
                time_taken: timeTaken || 0
            }, {
                onConflict: 'competition_id,user_id'
            })
            .select()
            .single();

        if (subError) throw subError;

        // Send submission confirmation email (best effort)
        try {
            const [{ data: user }, { data: competition }] = await Promise.all([
                supabaseAdmin
                    .from('users')
                    .select('email, full_name')
                    .eq('id', userId)
                    .single(),
                supabaseAdmin
                    .from('competitions')
                    .select('title')
                    .eq('id', compId)
                    .single()
            ]);

            if (user?.email) {
                await sendEmail(user.email, 'competitionSubmissionReceived', {
                    full_name: user.full_name,
                    competitionTitle: competition?.title || 'Competition',
                    score: totalScore,
                    submittedAt: submission.submitted_at
                });
            }
        } catch (emailError) {
            console.error('[Submission] Failed to send submission confirmation email:', emailError);
        }

        res.status(200).json({
            success: true,
            data: {
                submissionId: submission.id,
                totalScore,
                totalPossibleScore,
                message: "Competition submitted successfully"
            }
        });

        emitAdminEvent('competition-submission-received', {
            competitionId: compId,
            userId,
            submissionId: submission.id
        });

    } catch (error) {
        console.error('[Submission] Error:', error);
        res.status(500).json({
            success: false,
            message: "Failed to submit competition",
            error: error.message,
            details: error
        });
    }
};

// ===================================================================
// REGISTRATION SYSTEM - NEW ENDPOINTS
// ===================================================================

/**
 * Register user for a competition
 * POST /api/competitions/:id/register
 */
const registerForCompetition = async (req, res) => {
    try {
        const { id: competitionId } = req.params;
        const userId = req.user.id;

        console.log(`[Registration] User ${userId} attempting to register for competition ${competitionId}`);

        // 1. Check if competition exists and is in registration_open state
        const { data: competition, error: compError } = await supabaseAdmin
            .from('competitions')
            .select('*')
            .eq('id', competitionId)
            .single();

        if (compError || !competition) {
            return res.status(404).json({
                success: false,
                message: 'Competition not found'
            });
        }

        // 2. Check if registration is open
        if (competition.status !== 'registration_open') {
            return res.status(400).json({
                success: false,
                message: `Registration is not open. Current status: ${competition.status}`
            });
        }

        // 3. Check registration dates
        const now = new Date();
        const registrationStart = new Date(competition.registration_start_date);
        const registrationEnd = new Date(competition.registration_end_date);

        if (now < registrationStart) {
            return res.status(400).json({
                success: false,
                message: 'Registration has not started yet'
            });
        }

        if (now > registrationEnd) {
            return res.status(400).json({
                success: false,
                message: 'Registration period has ended'
            });
        }

        // 4. Check if already registered
        const { data: existingReg } = await supabaseAdmin
            .from('competition_registrations')
            .select('*')
            .eq('competition_id', competitionId)
            .eq('user_id', userId)
            .single();

        if (existingReg && existingReg.status === 'registered') {
            return res.status(400).json({
                success: false,
                message: 'You are already registered for this competition'
            });
        }

        // 5. Check max participants limit
        if (competition.max_participants) {
            const { count: registeredCount } = await supabaseAdmin
                .from('competition_registrations')
                .select('*', { count: 'exact', head: true })
                .eq('competition_id', competitionId)
                .eq('status', 'registered');

            if (registeredCount >= competition.max_participants) {
                return res.status(400).json({
                    success: false,
                    message: 'Competition has reached maximum participants limit'
                });
            }
        }

        // 6. Register the user
        const { data: registration, error: regError } = await supabaseAdmin
            .from('competition_registrations')
            .insert({
                competition_id: competitionId,
                user_id: userId,
                status: 'registered'
            })
            .select()
            .single();

        if (regError) {
            console.error('[Registration] Error:', regError);
            throw regError;
        }

        // 7. Get user details for email
        const { data: userData } = await supabaseAdmin
            .from('users')
            .select('email, full_name')
            .eq('id', userId)
            .single();

        // 8. Send registration confirmation email
        if (userData) {
            sendEmail(userData.email, 'competitionRegistration', { ...userData, competition }).catch(err => {
                console.error('[Registration] Failed to send email:', err);
            });
        }

        // 9. Create notification for user
        await supabaseAdmin
            .from('user_notifications')
            .insert({
                user_id: userId,
                competition_id: competitionId,
                type: 'registration_confirmed',
                title: 'Registration Confirmed!',
                message: `You have successfully registered for ${competition.title}. The competition starts on ${new Date(competition.start_date).toLocaleString()}.`
            });

        console.log(`[Registration] Success! Registration ID: ${registration.id}`);

        res.status(201).json({
            success: true,
            message: 'Successfully registered for competition',
            data: {
                registrationId: registration.id,
                competitionTitle: competition.title,
                startDate: competition.start_date
            }
        });

        emitAdminEvent('competition-registration-created', {
            competitionId,
            userId,
            registrationId: registration.id
        });

    } catch (error) {
        console.error('[Registration] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to register for competition',
            error: error.message
        });
    }
};

/**
 * Cancel registration for a competition
 * DELETE /api/competitions/:id/register
 */
const cancelRegistration = async (req, res) => {
    try {
        const { id: competitionId } = req.params;
        const userId = req.user.id;
        const { reason } = req.body;

        console.log(`[Cancel Registration] User ${userId} cancelling registration for ${competitionId}`);

        // 1. Check if competition has started
        const { data: competition } = await supabaseAdmin
            .from('competitions')
            .select('title, start_date, status')
            .eq('id', competitionId)
            .single();

        if (!competition) {
            return res.status(404).json({
                success: false,
                message: 'Competition not found'
            });
        }

        // Don't allow cancellation if competition has already started
        if (competition.status === 'active' || competition.status === 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Cannot cancel registration - competition has already started'
            });
        }

        // 2. Update registration status
        const { data: updated, error: updateError } = await supabaseAdmin
            .from('competition_registrations')
            .update({
                status: 'cancelled',
                cancelled_at: new Date().toISOString(),
                cancellation_reason: reason || 'User requested cancellation'
            })
            .eq('competition_id', competitionId)
            .eq('user_id', userId)
            .eq('status', 'registered')
            .select()
            .single();

        if (updateError || !updated) {
            return res.status(404).json({
                success: false,
                message: 'No active registration found'
            });
        }

        // 3. Create notification
        await supabaseAdmin
            .from('user_notifications')
            .insert({
                user_id: userId,
                competition_id: competitionId,
                type: 'registration_cancelled',
                title: 'Registration Cancelled',
                message: `Your registration for ${competition.title} has been cancelled.`
            });

        // 4. Send cancellation email (best effort)
        try {
            const { data: userData } = await supabaseAdmin
                .from('users')
                .select('email, full_name')
                .eq('id', userId)
                .single();

            if (userData?.email) {
                await sendEmail(userData.email, 'competitionRegistrationCancelled', {
                    full_name: userData.full_name,
                    competitionTitle: competition.title,
                    reason: reason || 'User requested cancellation'
                });
            }
        } catch (emailError) {
            console.error('[Cancel Registration] Failed to send cancellation email:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Registration cancelled successfully'
        });

        emitAdminEvent('competition-registration-cancelled', {
            competitionId,
            userId
        });

    } catch (error) {
        console.error('[Cancel Registration] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to cancel registration',
            error: error.message
        });
    }
};

/**
 * Get user's registrations
 * GET /api/competitions/my-registrations
 */
const getMyRegistrations = async (req, res) => {
    try {
        const userId = req.user.id;

        const { data: registrations, error } = await supabaseAdmin
            .from('competition_registrations')
            .select(`
                *,
                competition:competitions(*)
            `)
            .eq('user_id', userId)
            .order('registered_at', { ascending: false });

        if (error) throw error;

        res.status(200).json({
            success: true,
            data: registrations
        });

    } catch (error) {
        console.error('[My Registrations] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch registrations',
            error: error.message
        });
    }
};

/**
 * Get registrations for a competition (Admin only)
 * GET /api/admin/competitions/:id/registrations
 */
const getCompetitionRegistrations = async (req, res) => {
    try {
        const { id: competitionId } = req.params;
        const { status, search, limit = 50, offset = 0 } = req.query;

        let query = supabaseAdmin
            .from('competition_registrations')
            .select('*', { count: 'exact' })
            .eq('competition_id', competitionId);

        if (status) {
            query = query.eq('status', status);
        }

        query = query
            .order('registered_at', { ascending: false })
            .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

        const { data: registrations, error, count } = await query;

        if (error) throw error;

        // Fetch user profiles separately for each registration
        const registrationsWithUsers = await Promise.all(
            registrations.map(async (registration) => {
                const { data: userProfile } = await supabaseAdmin
                    .from('user_profiles')
                    .select('full_name, email, college_name, roll_number')
                    .eq('id', registration.user_id)
                    .single();

                return {
                    ...registration,
                    user_profiles: userProfile || null
                };
            })
        );

        // Apply search filter if provided (after fetching user data)
        let filteredRegistrations = registrationsWithUsers;
        if (search) {
            const searchLower = search.toLowerCase();
            filteredRegistrations = registrationsWithUsers.filter(reg => {
                const profile = reg.user_profiles;
                if (!profile) return false;
                return (
                    profile.full_name?.toLowerCase().includes(searchLower) ||
                    profile.email?.toLowerCase().includes(searchLower) ||
                    profile.roll_number?.toLowerCase().includes(searchLower)
                );
            });
        }

        res.status(200).json({
            success: true,
            data: filteredRegistrations,
            pagination: {
                total: search ? filteredRegistrations.length : count,
                limit: parseInt(limit),
                offset: parseInt(offset)
            }
        });

    } catch (error) {
        console.error('[Get Registrations] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch registrations',
            error: error.message
        });
    }
};

/**
 * Check if user is registered
 * GET /api/competitions/:id/registration-status
 */
const checkRegistrationStatus = async (req, res) => {
    try {
        const { id: competitionId } = req.params;
        const userId = req.user.id;

        const { data: registration } = await supabaseAdmin
            .from('competition_registrations')
            .select('*')
            .eq('competition_id', competitionId)
            .eq('user_id', userId)
            .single();

        res.status(200).json({
            success: true,
            data: {
                isRegistered: !!registration && registration.status === 'registered',
                registration: registration || null
            }
        });

    } catch (error) {
        res.status(200).json({
            success: true,
            data: {
                isRegistered: false,
                registration: null
            }
        });
    }
};

/**
 * Get user notifications
 * GET /api/notifications
 */
const getUserNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        const { limit = 20, unreadOnly = false } = req.query;

        let query = supabaseAdmin
            .from('user_notifications')
            .select('*')
            .eq('user_id', userId);

        if (unreadOnly === 'true') {
            query = query.eq('is_read', false);
        }

        query = query
            .order('created_at', { ascending: false })
            .limit(parseInt(limit));

        const { data: notifications, error } = await query;

        if (error) throw error;

        // Get unread count
        const { count: unreadCount } = await supabaseAdmin
            .from('user_notifications')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('is_read', false);

        res.status(200).json({
            success: true,
            data: {
                notifications,
                unreadCount
            }
        });

    } catch (error) {
        console.error('[Get Notifications] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch notifications',
            error: error.message
        });
    }
};

/**
 * Mark notification as read
 * PATCH /api/notifications/:id/read
 */
const markNotificationAsRead = async (req, res) => {
    try {
        const { id: notificationId } = req.params;
        const userId = req.user.id;

        const { error } = await supabaseAdmin
            .from('user_notifications')
            .update({
                is_read: true,
                read_at: new Date().toISOString()
            })
            .eq('id', notificationId)
            .eq('user_id', userId);

        if (error) throw error;

        res.status(200).json({
            success: true,
            message: 'Notification marked as read'
        });

    } catch (error) {
        console.error('[Mark Read] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark notification as read',
            error: error.message
        });
    }
};

/**
 * Mark all notifications as read
 * PATCH /api/notifications/read-all
 */
const markAllNotificationsAsRead = async (req, res) => {
    try {
        const userId = req.user.id;

        const { error } = await supabaseAdmin
            .from('user_notifications')
            .update({
                is_read: true,
                read_at: new Date().toISOString()
            })
            .eq('user_id', userId)
            .eq('is_read', false);

        if (error) throw error;

        res.status(200).json({
            success: true,
            message: 'All notifications marked as read'
        });

    } catch (error) {
        console.error('[Mark All Read] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark all notifications as read',
            error: error.message
        });
    }
};

// ==================== PHASE 2: ADMIN TOOLS ====================

/**
 * Create announcement for a competition (Admin only)
 * POST /api/competitions/:id/announcements
 */
const createAnnouncement = async (req, res) => {
    try {
        const { id: competitionId } = req.params;
        const { title, content, priority, send_notification } = req.body;

        console.log(`[Create Announcement] Admin creating announcement for competition ${competitionId}`);

        // Validate input
        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: 'Title and content are required'
            });
        }

        // 1. Verify competition exists
        const { data: competition, error: compError } = await supabaseAdmin
            .from('competitions')
            .select('id, title')
            .eq('id', competitionId)
            .single();

        if (compError || !competition) {
            return res.status(404).json({
                success: false,
                message: 'Competition not found'
            });
        }

        // 2. Create announcement
        const { data: announcement, error: createError } = await supabaseAdmin
            .from('competition_announcements')
            .insert({
                competition_id: competitionId,
                title,
                content,
                priority: priority || 'normal',
                created_by: req.user.id
            })
            .select()
            .single();

        if (createError) {
            throw createError;
        }

        emitAdminEvent('competition-announcement-created', {
            competitionId,
            announcementId: announcement.id
        });

        // 3. If send_notification is true, notify all registered participants
        if (send_notification) {
            const { data: registrations } = await supabaseAdmin
                .from('competition_registrations')
                .select(`
                    user_id,
                    users:user_id (
                        id,
                        email,
                        full_name
                    )
                `)
                .eq('competition_id', competitionId)
                .eq('status', 'registered');

            if (registrations && registrations.length > 0) {
                // Send in-app notifications
                const notifications = registrations.map(reg => ({
                    user_id: reg.user_id,
                    type: 'announcement',
                    title: `📢 ${title}`,
                    message: content,
                    related_competition_id: competitionId,
                    priority: priority || 'normal'
                }));

                await supabaseAdmin
                    .from('user_notifications')
                    .insert(notifications);

                // Send email notifications
                sendBulkEmails(
                    registrations.map(r => r.users),
                    'competitionAnnouncement',
                    { ...registrations[0].users, competition, announcement }
                ).catch(err => {
                    console.error('[Create Announcement] Failed to send emails:', err);
                });

                console.log(`[Create Announcement] Sent notifications to ${registrations.length} participants`);
            }
        }

        res.status(201).json({
            success: true,
            message: 'Announcement created successfully',
            data: announcement
        });

    } catch (error) {
        console.error('[Create Announcement] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create announcement',
            error: error.message
        });
    }
};

/**
 * Get announcements for a competition
 * GET /api/competitions/:id/announcements
 */
const getAnnouncements = async (req, res) => {
    try {
        const { id: competitionId } = req.params;

        const { data: announcements, error } = await supabaseAdmin
            .from('competition_announcements')
            .select('*')
            .eq('competition_id', competitionId)
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json({
            success: true,
            data: announcements || []
        });

    } catch (error) {
        console.error('[Get Announcements] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch announcements',
            error: error.message
        });
    }
};

/**
 * Broadcast notification to all registered participants (Admin only)
 * POST /api/competitions/:id/broadcast
 */
const broadcastNotification = async (req, res) => {
    try {
        const { id: competitionId } = req.params;
        const { title, message, priority } = req.body;

        console.log(`[Broadcast] Admin broadcasting to competition ${competitionId}`);

        if (!title || !message) {
            return res.status(400).json({
                success: false,
                message: 'Title and message are required'
            });
        }

        // 1. Get all registered participants
        const { data: registrations, error: regError } = await supabaseAdmin
            .from('competition_registrations')
            .select('user_id')
            .eq('competition_id', competitionId)
            .in('status', ['registered', 'participated']);

        if (regError) throw regError;

        if (!registrations || registrations.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No registered participants found'
            });
        }

        // 2. Create notifications for all participants
        const notifications = registrations.map(reg => ({
            user_id: reg.user_id,
            type: 'general',
            title,
            message,
            related_competition_id: competitionId,
            priority: priority || 'normal'
        }));

        const { error: notifyError } = await supabaseAdmin
            .from('user_notifications')
            .insert(notifications);

        if (notifyError) throw notifyError;

        emitAdminEvent('competition-broadcast-sent', {
            competitionId,
            recipients: registrations.length
        });

        res.json({
            success: true,
            message: `Notification sent to ${registrations.length} participants`,
            data: {
                recipientCount: registrations.length
            }
        });

    } catch (error) {
        console.error('[Broadcast] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to broadcast notification',
            error: error.message
        });
    }
};

/**
 * Update registration status (disqualify/remove) (Admin only)
 * PATCH /api/competitions/:id/registrations/:registrationId/status
 */
const updateRegistrationStatus = async (req, res) => {
    try {
        const { id: competitionId, registrationId } = req.params;
        const { status, reason } = req.body;

        console.log(`[Update Registration Status] Admin updating registration ${registrationId} to ${status}`);

        // Validate status
        const validStatuses = ['registered', 'cancelled', 'participated', 'disqualified'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be one of: registered, cancelled, participated, disqualified'
            });
        }

        // 1. Get registration with user info
        const { data: registration, error: regError } = await supabaseAdmin
            .from('competition_registrations')
            .select('*, user_profiles(full_name, email)')
            .eq('id', registrationId)
            .eq('competition_id', competitionId)
            .single();

        if (regError || !registration) {
            return res.status(404).json({
                success: false,
                message: 'Registration not found'
            });
        }

        // 2. Update status
        const { data: updated, error: updateError } = await supabaseAdmin
            .from('competition_registrations')
            .update({
                status,
                updated_at: new Date().toISOString()
            })
            .eq('id', registrationId)
            .select()
            .single();

        if (updateError) throw updateError;

        // 3. Send notification to user
        let notificationMessage = '';
        let notificationType = 'general';

        if (status === 'disqualified') {
            notificationMessage = reason 
                ? `You have been disqualified from the competition. Reason: ${reason}`
                : 'You have been disqualified from the competition.';
            notificationType = 'disqualified';
        } else if (status === 'cancelled') {
            notificationMessage = 'Your registration has been cancelled by the admin.';
        }

        if (notificationMessage) {
            await supabaseAdmin
                .from('user_notifications')
                .insert({
                    user_id: registration.user_id,
                    type: notificationType,
                    title: '⚠️ Registration Status Update',
                    message: notificationMessage,
                    related_competition_id: competitionId,
                    priority: 'high'
                });

            // Send email notification for disqualification
            if (status === 'disqualified') {
                const { data: userData } = await supabaseAdmin
                    .from('users')
                    .select('email, full_name')
                    .eq('id', registration.user_id)
                    .single();

                const { data: competition } = await supabaseAdmin
                    .from('competitions')
                    .select('id, title')
                    .eq('id', competitionId)
                    .single();

                if (userData && competition) {
                    sendEmail(userData.email, 'competitionDisqualified', {
                        ...userData,
                        competition,
                        reason: reason || 'No reason provided'
                    }).catch(err => {
                        console.error('[Update Registration] Failed to send disqualification email:', err);
                    });
                }
            }
        }

        res.json({
            success: true,
            message: 'Registration status updated successfully',
            data: updated
        });

        emitAdminEvent('competition-registration-updated', {
            competitionId,
            registrationId,
            status
        });

    } catch (error) {
        console.error('[Update Registration Status] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update registration status',
            error: error.message
        });
    }
};

/**
 * Submit/update competition results (Admin only)
 * POST /api/competitions/:id/results
 */
const submitResults = async (req, res) => {
    try {
        const { id: competitionId } = req.params;
        const { results } = req.body; // Array of { user_id, score, rank, details }

        console.log(`[Submit Results] Admin submitting results for competition ${competitionId}`);

        if (!Array.isArray(results) || results.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Results array is required and must not be empty'
            });
        }

        // 1. Verify competition exists
        const { data: competition, error: compError } = await supabaseAdmin
            .from('competitions')
            .select('id, title')
            .eq('id', competitionId)
            .single();

        if (compError || !competition) {
            return res.status(404).json({
                success: false,
                message: 'Competition not found'
            });
        }

        // 2. Prepare results data with registration validation
        const resultsToInsert = [];
        const userIds = results.map(r => r.user_id);

        // Get all registrations for validation
        const { data: registrations } = await supabaseAdmin
            .from('competition_registrations')
            .select('user_id')
            .eq('competition_id', competitionId)
            .in('user_id', userIds);

        const registeredUserIds = new Set(registrations?.map(r => r.user_id) || []);

        for (const result of results) {
            if (!registeredUserIds.has(result.user_id)) {
                console.warn(`[Submit Results] User ${result.user_id} not registered, skipping`);
                continue;
            }

            resultsToInsert.push({
                competition_id: competitionId,
                user_id: result.user_id,
                score: result.score || 0,
                rank: result.rank || null,
                time_taken: result.time_taken || null,
                details: result.details || {}
            });
        }

        if (resultsToInsert.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid results to insert. Users must be registered for the competition.'
            });
        }

        // 3. Insert results (upsert to handle updates)
        const { data: insertedResults, error: insertError } = await supabaseAdmin
            .from('competition_results')
            .upsert(resultsToInsert, {
                onConflict: 'competition_id,user_id',
                ignoreDuplicates: false
            })
            .select();

        if (insertError) throw insertError;

        emitAdminEvent('competition-results-submitted', {
            competitionId,
            resultCount: insertedResults?.length || 0
        });

        // 4. Update registration status to 'participated'
        await supabaseAdmin
            .from('competition_registrations')
            .update({ status: 'participated' })
            .eq('competition_id', competitionId)
            .in('user_id', resultsToInsert.map(r => r.user_id));

        // 5. Get user details for notifications and emails
        const { data: usersData } = await supabaseAdmin
            .from('users')
            .select('id, email, full_name')
            .in('id', resultsToInsert.map(r => r.user_id));

        // 6. Send in-app notifications to users about their results
        const notifications = resultsToInsert.map(result => ({
            user_id: result.user_id,
            type: 'results',
            title: '🏆 Competition Results Available',
            message: `Your results for ${competition.title} are now available. Rank: ${result.rank || 'N/A'}, Score: ${result.score}`,
            related_competition_id: competitionId,
            priority: 'normal'
        }));

        await supabaseAdmin
            .from('user_notifications')
            .insert(notifications);

        // 7. Send email notifications with results
        if (usersData && usersData.length > 0) {
            for (const user of usersData) {
                const userResult = resultsToInsert.find(r => r.user_id === user.id);
                if (userResult) {
                    sendEmail(user.email, 'competitionResults', {
                        ...user,
                        competition,
                        userResults: userResult
                    }).catch(err => {
                        console.error(`[Submit Results] Failed to send email to ${user.email}:`, err);
                    });
                }
            }
        }

        res.json({
            success: true,
            message: 'Results submitted successfully',
            data: {
                inserted: insertedResults.length,
                competition: competition.title
            }
        });

    } catch (error) {
        console.error('[Submit Results] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit results',
            error: error.message
        });
    }
};

/**
 * Get competition leaderboard
 * GET /api/competitions/:id/leaderboard
 */
const getLeaderboard = async (req, res) => {
    try {
        const { id: competitionId } = req.params;
        const { limit = 100 } = req.query;

        console.log(`[Get Leaderboard] Fetching leaderboard for competition ${competitionId}`);

        // Get results with user profiles
        const { data: results, error } = await supabaseAdmin
            .from('competition_results')
            .select(`
                *,
                user_profiles:user_id (
                    full_name,
                    email,
                    college_name,
                    roll_number
                )
            `)
            .eq('competition_id', competitionId)
            .order('rank', { ascending: true, nullsFirst: false })
            .order('score', { ascending: false })
            .limit(parseInt(limit));

        if (error) throw error;

        emitAdminEvent('competition-announcement-deleted', {
            competitionId,
            announcementId
        });

        res.json({
            success: true,
            data: results || []
        });

    } catch (error) {
        console.error('[Get Leaderboard] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch leaderboard',
            error: error.message
        });
    }
};

/**
 * Delete announcement (Admin only)
 * DELETE /api/competitions/:id/announcements/:announcementId
 */
const deleteAnnouncement = async (req, res) => {
    try {
        const { id: competitionId, announcementId } = req.params;

        const { error } = await supabaseAdmin
            .from('competition_announcements')
            .delete()
            .eq('id', announcementId)
            .eq('competition_id', competitionId);

        if (error) throw error;

        res.json({
            success: true,
            message: 'Announcement deleted successfully'
        });

    } catch (error) {
        console.error('[Delete Announcement] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete announcement',
            error: error.message
        });
    }
};

/**
 * Delete competition (Admin only)
 * DELETE /api/competitions/:id
 * Can only delete if status is NOT 'active'
 */
const deleteCompetition = async (req, res) => {
    try {
        const { id: competitionId } = req.params;

        // Check competition status
        const { data: competition, error: fetchError } = await supabaseAdmin
            .from('competitions')
            .select('status')
            .eq('id', competitionId)
            .single();

        if (fetchError) throw fetchError;

        if (!competition) {
            return res.status(404).json({
                success: false,
                message: 'Competition not found'
            });
        }

        // Prevent deletion if active
        if (competition.status === 'active') {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete an active competition. Please end it first.'
            });
        }

        // Delete competition (CASCADE will handle related records)
        const { error: deleteError } = await supabaseAdmin
            .from('competitions')
            .delete()
            .eq('id', competitionId);

        if (deleteError) throw deleteError;

        logger.info(`Competition ${competitionId} deleted successfully`);

        emitAdminEvent('competition-deleted', { competitionId });

        res.json({
            success: true,
            message: 'Competition deleted successfully'
        });

    } catch (error) {
        console.error('[Delete Competition] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete competition',
            error: error.message
        });
    }
};

/**
 * End competition manually (Admin only)
 * PATCH /api/competitions/:id/end
 * Changes status to 'completed' and triggers results calculation
 */
const endCompetition = async (req, res) => {
    try {
        const { id: competitionId } = req.params;

        // Check if competition exists and is active
        const { data: competition, error: fetchError } = await supabaseAdmin
            .from('competitions')
            .select('*')
            .eq('id', competitionId)
            .single();

        if (fetchError) throw fetchError;

        if (!competition) {
            return res.status(404).json({
                success: false,
                message: 'Competition not found'
            });
        }

        if (competition.status !== 'active') {
            return res.status(400).json({
                success: false,
                message: 'Only active competitions can be ended'
            });
        }

        // Update status to completed
        const { error: updateError } = await supabaseAdmin
            .from('competitions')
            .update({
                status: 'completed',
                end_date: new Date().toISOString(),
                updated_at: new Date().toISOString()
            })
            .eq('id', competitionId);

        if (updateError) throw updateError;

        // Get all submissions for this competition
        const { data: submissions, error: submissionsError } = await supabaseAdmin
            .from('competition_submissions')
            .select('*')
            .eq('competition_id', competitionId);

        if (!submissionsError && submissions && submissions.length > 0) {
            // Calculate scores and rankings
            const rankedSubmissions = submissions
                .sort((a, b) => {
                    // Sort by score (desc), then by time_taken (asc)
                    if (b.score !== a.score) {
                        return b.score - a.score;
                    }
                    return (a.time_taken || 0) - (b.time_taken || 0);
                })
                .map((submission, index) => ({
                    user_id: submission.user_id,
                    competition_id: competitionId,
                    score: submission.score,
                    rank: index + 1,
                    time_taken: submission.time_taken,
                    details: submission.answers || {}
                }));

            // Insert results
            const { error: resultsError } = await supabaseAdmin
                .from('competition_results')
                .upsert(rankedSubmissions, {
                    onConflict: 'user_id,competition_id'
                });

            if (resultsError) {
                console.error('Error saving results:', resultsError);
            }
        }

        logger.info(`Competition ${competitionId} ended manually`);

        emitAdminEvent('competition-ended', {
            competitionId,
            submissions: submissions?.length || 0
        });

        res.json({
            success: true,
            message: 'Competition ended successfully',
            data: {
                competitionId,
                status: 'completed',
                resultsCalculated: submissions ? submissions.length : 0
            }
        });

    } catch (error) {
        console.error('[End Competition] Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to end competition',
            error: error.message
        });
    }
};

module.exports = {
    createCompetition,
    getCompetitions,
    getCompetitionById,
    generateSectionQuestions,
    publishCompetition,
    submitCompetition,
    // Registration endpoints
    registerForCompetition,
    cancelRegistration,
    getMyRegistrations,
    getCompetitionRegistrations,
    checkRegistrationStatus,
    // Notification endpoints
    getUserNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    // Phase 2: Admin tools
    createAnnouncement,
    getAnnouncements,
    deleteAnnouncement,
    broadcastNotification,
    updateRegistrationStatus,
    submitResults,
    getLeaderboard,
    // Admin competition management
    deleteCompetition,
    endCompetition
};

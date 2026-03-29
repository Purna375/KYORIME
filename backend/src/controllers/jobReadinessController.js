const Groq = require('groq-sdk');
const pdf = require('pdf-parse');
const fs = require('fs');
const { supabaseAdmin } = require('../config/supabase');
const { sendEmail } = require('../services/emailService');

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

const initAssessment = async (req, res) => {
    try {
        const { role } = req.body;
        const file = req.file;

        if (!role || !file) {
            return res.status(400).json({ success: false, message: "Role and Resume are required." });
        }

        console.log("[Job Readiness] Step 1: Parsing PDF...");

        // 1. Parse Resume Text
        const buffer = fs.readFileSync(file.path);
        const data = await pdf(buffer);
        const resumeText = data.text;

        console.log("[Job Readiness] Step 2: Resume parsed, length:", resumeText.length);

        // 2. Call Groq to Generate Questions
        console.log("[Job Readiness] Step 3: Calling Groq API...");

        const prompt = `
            Act as a Senior Technical Recruiter and Hiring Manager.
            I need to assess a candidate for the role of: "${role}".
            Here is their resume content for context:
            "${resumeText.substring(0, 6000)}"

            Generate a structured JSON assessment to test their readiness. 
            Ensure the technical questions are strictly relevant to the role and the skills mentioned in the resume.
            The assessment must have exactly this structure:
            {
                "assessment": {
                    "verbal": [
                        { "id": 1, "question": "...", "options": ["A", "B", "C", "D"], "answer": 0 }
                        // ... Generate 5 Verbal Ability questions (Grammar, Comprehension, Communication)
                    ],
                    "aptitude": [
                        { "id": 6, "question": "...", "options": ["A", "B", "C", "D"], "answer": 0 }
                        // ... Generate 5 Aptitude questions (Logical Reasoning, Data Interpretation)
                    ],
                    "technical": [
                        { "id": 11, "question": "...", "options": ["A", "B", "C", "D"], "answer": 0 }
                        // ... Generate 5 Technical questions (Specific to Role)
                    ],
                    "coding": {
                        "title": "Problem Title",
                        "description": "Problem Description",
                        "starterCode": "function solve() { \\n  // Write your code here\\n }",
                        "testCases": [{ "input": "...", "expected": "..." }]
                    }
                }
            }

            IMPORTANT: 
            1. Return ONLY valid JSON.
            2. The "answer" field for MCQs should be the INDEX (0-3) of the correct option.
            3. Ensure "starterCode" uses proper escaping for newlines.
        `;

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                { role: 'system', content: 'You are a precise technical assessment generator. Output strictly JSON.' },
                { role: 'user', content: prompt }
            ],
            temperature: 0.5,
            response_format: { type: 'json_object' }
        });

        const rawResponse = JSON.parse(completion.choices[0].message.content);
        // Normalize response structure if necessary (sometimes AI wraps in extra keys)
        const assessmentData = rawResponse.assessment || rawResponse;

        console.log("[Job Readiness] Step 4: Groq response received and parsed.");

        // 3. Save to Database (if user is authenticated)
        let sessionId = null;
        if (req.user) {
            try {
                const { data: session, error: dbError } = await supabaseAdmin
                    .from('job_readiness_sessions')
                    .insert([{
                        user_id: req.user.id,
                        target_role: role,
                        assessment_data: assessmentData,
                        status: 'pending'
                    }])
                    .select()
                    .single();

                if (!dbError && session) {
                    sessionId = session.id;
                } else {
                    console.warn("Job Readiness DB Save Error:", dbError);
                }
            } catch (dbEx) {
                console.warn("Job Readiness DB Exception:", dbEx.message);
            }
        }

        res.status(200).json({
            success: true,
            data: { ...assessmentData, sessionId },
            message: "Assessment generated successfully."
        });

    } catch (error) {
        console.error("Job Readiness Init Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to generate assessment. " + (error.message || ""),
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

const submitAssessment = async (req, res) => {
    try {
        const { sessionId, answers } = req.body;

        if (!sessionId || !answers) {
            return res.status(400).json({ success: false, message: "Session ID and Answers are required." });
        }

        console.log("[Job Readiness] Step 1: Fetching session from DB...");

        // 1. Fetch original assessment data
        const { data: session, error: fetchError } = await supabaseAdmin
            .from('job_readiness_sessions')
            .select('*')
            .eq('id', sessionId)
            .single();

        if (fetchError || !session) {
            console.error("Session fetch error:", fetchError);
            return res.status(404).json({ success: false, message: "Assessment session not found." });
        }

        const { assessment_data } = session;

        // 2. Calculate MCQ Scores per section
        let mcqCorrect = 0;
        let mcqTotal = 0;

        // Calculate individual section scores
        const sectionScores = {};
        ['verbal', 'aptitude', 'technical'].forEach(section => {
            if (assessment_data[section]) {
                let correct = 0;
                let total = 0;
                assessment_data[section].forEach(q => {
                    total++;
                    if (answers[section] && answers[section][q.id] == q.answer) {
                        correct++;
                    }
                });
                // Each section score out of 250 (total 1000 divided by 4 sections)
                sectionScores[section] = {
                    correct,
                    total,
                    score: total > 0 ? Math.round((correct / total) * 250) : 0
                };
                mcqCorrect += correct;
                mcqTotal += total;
            } else {
                sectionScores[section] = { correct: 0, total: 0, score: 0 };
            }
        });

        console.log("[Job Readiness] Section Scores:", sectionScores);

        // 3. Use Groq to analyze the Coding solution and provide general feedback
        console.log("[Job Readiness] Step 2: Analyzing with Groq...");

        const analysisPrompt = `
            Act as an Expert Technical Interviewer.
            Analyze a candidate's performance on a Job Readiness Assessment for the role: "${session.target_role}".

            PERFORMANCE DATA:
            - Verbal: ${sectionScores.verbal.correct}/${sectionScores.verbal.total} correct
            - Aptitude: ${sectionScores.aptitude.correct}/${sectionScores.aptitude.total} correct
            - Technical: ${sectionScores.technical.correct}/${sectionScores.technical.total} correct
            - Coding Problem: "${assessment_data.coding.title}"
            - Coding Solution Submitted: 
            \`\`\`javascript
            ${answers.coding || "// No solution provided"}
            \`\`\`

            Calculate scores based on this formula:
            - Verbal: ${sectionScores.verbal.score}/250 (based on ${sectionScores.verbal.correct}/${sectionScores.verbal.total})
            - Aptitude: ${sectionScores.aptitude.score}/250 (based on ${sectionScores.aptitude.correct}/${sectionScores.aptitude.total})
            - Technical: ${sectionScores.technical.score}/250 (based on ${sectionScores.technical.correct}/${sectionScores.technical.total})
            - Coding: Rate the solution quality out of 250 based on correctness, efficiency, code quality

            Generate a detailed qualitative feedback report in JSON format:
            {
                "overallScore": "<sum of all 4 section scores>",
                "sections": {
                    "verbal": { "score": ${sectionScores.verbal.score}, "feedback": "Brief qualitative feedback on verbal performance" },
                    "aptitude": { "score": ${sectionScores.aptitude.score}, "feedback": "Brief qualitative feedback on aptitude performance" },
                    "technical": { "score": ${sectionScores.technical.score}, "feedback": "Brief qualitative feedback on technical performance" },
                    "coding": { "score": "<0-250 based on solution quality>", "review": "Detailed review of the code solution", "suggestions": "Improvement suggestions" }
                },
                "strengths": ["List 2-3 key strengths"],
                "weaknesses": ["List 2-3 areas needing improvement"],
                "recommendations": ["List 3-4 specific actionable recommendations"]
            }

            IMPORTANT: 
            1. Use the EXACT scores provided for verbal, aptitude, and technical sections.
            2. Evaluate the coding solution and assign a score out of 250.
            3. Calculate overallScore = verbal + aptitude + technical + coding (max 1000).
            4. Return ONLY valid JSON with NO markdown formatting.
        `;

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                { role: 'system', content: 'You are a senior technical evaluator. Output strictly valid JSON without any markdown formatting or code blocks.' },
                { role: 'user', content: analysisPrompt }
            ],
            temperature: 0.3,
            response_format: { type: 'json_object' }
        });

        let feedback;
        try {
            // Remove any markdown code block markers if present
            let content = completion.choices[0].message.content.trim();
            content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            feedback = JSON.parse(content);
        } catch (parseError) {
            console.error("Failed to parse AI feedback, using fallback:", parseError);
            // Fallback to calculated scores
            feedback = {
                overallScore: sectionScores.verbal.score + sectionScores.aptitude.score + sectionScores.technical.score,
                sections: {
                    verbal: { score: sectionScores.verbal.score, feedback: "Performance analyzed based on answers" },
                    aptitude: { score: sectionScores.aptitude.score, feedback: "Performance analyzed based on answers" },
                    technical: { score: sectionScores.technical.score, feedback: "Performance analyzed based on answers" },
                    coding: { score: 0, review: "No coding evaluation available", suggestions: "Practice more coding problems" }
                },
                strengths: ["Attempted all sections"],
                weaknesses: ["Needs more practice"],
                recommendations: ["Practice more problems", "Review fundamental concepts"]
            };
        }

        // Ensure section scores exist and are properly formatted
        if (!feedback.sections) {
            feedback.sections = {};
        }
        ['verbal', 'aptitude', 'technical'].forEach(section => {
            if (!feedback.sections[section] || typeof feedback.sections[section].score !== 'number') {
                feedback.sections[section] = {
                    score: sectionScores[section].score,
                    feedback: feedback.sections[section]?.feedback || "Performance analyzed based on answers"
                };
            }
        });
        if (!feedback.sections.coding || typeof feedback.sections.coding.score !== 'number') {
            feedback.sections.coding = {
                score: 0,
                review: feedback.sections.coding?.review || "Coding solution submitted",
                suggestions: feedback.sections.coding?.suggestions || "Keep practicing"
            };
        }

        // Recalculate overall score to ensure accuracy
        const finalScore = feedback.sections.verbal.score + 
                          feedback.sections.aptitude.score + 
                          feedback.sections.technical.score + 
                          feedback.sections.coding.score;
        feedback.overallScore = finalScore;

        // 4. Update Database
        console.log("[Job Readiness] Step 3: Updating session in DB...");
        const { error: updateError } = await supabaseAdmin
            .from('job_readiness_sessions')
            .update({
                user_answers: answers,
                score: finalScore,
                feedback: feedback,
                status: 'completed'
            })
            .eq('id', sessionId);

        if (updateError) {
            console.warn("Session update error:", updateError);
        }

        // Send job readiness completion email (best effort)
        try {
            const { data: user } = await supabaseAdmin
                .from('users')
                .select('email, full_name')
                .eq('id', session.user_id)
                .single();

            if (user?.email) {
                const level = finalScore >= 800 ? 'Excellent' :
                    finalScore >= 650 ? 'Strong' :
                        finalScore >= 500 ? 'Good' : 'Needs Improvement';

                await sendEmail(user.email, 'assessmentComplete', {
                    full_name: user.full_name,
                    score: finalScore,
                    level,
                    assessmentId: sessionId,
                    role: session.target_role
                });
            }
        } catch (emailError) {
            console.error('Failed to send job readiness completion email:', emailError);
        }

        res.status(200).json({
            success: true,
            data: {
                score: finalScore,
                feedback: feedback
            },
            message: "Assessment submitted and analyzed successfully."
        });

    } catch (error) {
        console.error("Job Readiness Submit Error:", error);
        res.status(500).json({ success: false, message: "Failed to analyze assessment results." });
    }
};

const getHistory = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const { data: sessions, error } = await supabaseAdmin
            .from('job_readiness_sessions')
            .select('id, target_role, score, status, created_at, feedback')
            .eq('user_id', req.user.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error("History fetch error:", error);
            return res.status(500).json({ success: false, message: "Failed to fetch history" });
        }

        res.status(200).json({
            success: true,
            data: sessions
        });

    } catch (error) {
        console.error("Job Readiness History Error:", error);
        res.status(500).json({ success: false, message: "An error occurred" });
    }
};

const getSession = async (req, res) => {
    try {
        const { id } = req.params;
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const { data: session, error } = await supabaseAdmin
            .from('job_readiness_sessions')
            .select('*')
            .eq('id', id)
            .eq('user_id', req.user.id)
            .single();

        if (error || !session) {
            return res.status(404).json({ success: false, message: "Session not found" });
        }

        res.status(200).json({
            success: true,
            data: session
        });

    } catch (error) {
        console.error("Job Readiness Session Error:", error);
        res.status(500).json({ success: false, message: "An error occurred" });
    }
};

const deleteSession = async (req, res) => {
    try {
        const { id } = req.params;
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const { error } = await supabaseAdmin
            .from('job_readiness_sessions')
            .delete()
            .eq('id', id)
            .eq('user_id', req.user.id);

        if (error) {
            console.error("Delete session error:", error);
            return res.status(500).json({ success: false, message: "Failed to delete assessment" });
        }

        res.status(200).json({
            success: true,
            message: "Assessment deleted successfully"
        });

    } catch (error) {
        console.error("Job Readiness Delete Error:", error);
        res.status(500).json({ success: false, message: "An error occurred" });
    }
};

module.exports = {
    initAssessment,
    submitAssessment,
    getHistory,
    getSession,
    deleteSession
};

const Groq = require('groq-sdk');
const pdf = require('pdf-parse');
const fs = require('fs');
const { supabaseAdmin } = require('../config/supabase');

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

        // 2. Calculate MCQ Scores
        // Updated categories to include 'verbal'
        let mcqCorrect = 0;
        let mcqTotal = 0;

        ['verbal', 'aptitude', 'technical'].forEach(section => {
            if (assessment_data[section]) {
                assessment_data[section].forEach(q => {
                    mcqTotal++;
                    if (answers[section] && answers[section][q.id] == q.answer) {
                        mcqCorrect++;
                    }
                });
            }
        });

        // 3. Use Groq to analyze the Coding solution and provide general feedback
        console.log("[Job Readiness] Step 2: Analyzing with Groq...");

        const analysisPrompt = `
            Act as an Expert Technical Interviewer.
            Analyze a candidate's performance on a Job Readiness Assessment for the role: "${session.target_role}".

            PERFORMANCE DATA:
            - MCQ Score: ${mcqCorrect}/${mcqTotal} (Covers Verbal, Aptitude, Technical)
            - Technical Questions Covered: ${assessment_data.technical ? assessment_data.technical.map(q => q.question).join(", ") : "N/A"}
            - Coding Problem: "${assessment_data.coding.title}"
            - Coding Solution Submitted: 
            \`\`\`javascript
            ${answers.coding || "// No solution provided"}
            \`\`\`

            Generate a detailed qualitative feedback report in JSON format:
            {
                "overallScore": 0-1000, 
                "sections": {
                    "verbal": { "score": 0-1000, "feedback": "..." },
                    "aptitude": { "score": 0-1000, "feedback": "..." },
                    "technical": { "score": 0-1000, "feedback": "..." },
                    "coding": { "score": 0-1000, "review": "Detailed review...", "suggestions": "..." }
                },
                "strengths": ["...", "..."],
                "weaknesses": ["...", "..."],
                "recommendations": ["...", "..."],
                "scoreBreakdown": "Briefly explain how the 1000 score is distributed (e.g. 250 per section)."
            }

            IMPORTANT: 
            1. The "overallScore" must be out of 1000.
            2. Evaluate the coding solution rigorously.
            3. Return ONLY valid JSON.
        `;

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                { role: 'system', content: 'You are a senior technical evaluator. Output strictly JSON.' },
                { role: 'user', content: analysisPrompt }
            ],
            temperature: 0.3,
            response_format: { type: 'json_object' }
        });

        const feedback = JSON.parse(completion.choices[0].message.content);
        const finalScore = feedback.overallScore;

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

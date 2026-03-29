const { supabaseAdmin } = require('../config/supabase');
const geminiService = require('../services/geminiService');
const pdfParse = require('pdf-parse');
const logger = require('../utils/logger');
const fs = require('fs');
const { sendEmail } = require('../services/emailService');

/**
 * Analyze a resume for readiness
 */
const analyzeResumeCompliance = async (req, res) => {
    try {
        const { role } = req.body;
        const file = req.file;
        const userId = req.user?.id || req.user?.userId;

        if (!file || !role) {
            return res.status(400).json({
                success: false,
                error: 'Please provide both a resume file and a target role'
            });
        }

        logger.info(`Starting resume analysis for user ${userId}, role: ${role}`);

        // Extract text from PDF
        let resumeText = '';
        if (file.mimetype === 'application/pdf') {
            const dataBuffer = fs.readFileSync(file.path);
            const pdfData = await pdfParse(dataBuffer);
            resumeText = pdfData.text;
        } else if (file.mimetype === 'text/plain') {
            resumeText = fs.readFileSync(file.path, 'utf8');
        } else {
            // For docx/etc, we'd need mammal or similar, but for now support PDF/Text
            // Or just try to read as utf8 if it's not binary
            logger.warn('Unsupported file type, trying to read as text');
            resumeText = fs.readFileSync(file.path, 'utf8');
        }

        // Clean up file
        try {
            fs.unlinkSync(file.path);
        } catch (e) {
            logger.warn('Failed to delete temp file:', e);
        }

        if (!resumeText || resumeText.length < 50) {
            return res.status(400).json({
                success: false,
                error: 'Could not extract sufficient text from resume'
            });
        }

        // Generate Analysis
        const analysis = await geminiService.analyzeResume(resumeText, role);

        // Try to save to DB
        let savedId = null;
        try {
            const { data, error } = await supabaseAdmin.from('resume_readiness_analyses').insert({
                user_id: userId,
                role: role,
                score: analysis.score,
                analysis_data: analysis,
                created_at: new Date()
            }).select().single();

            if (!error) {
                savedId = data.id;
            } else {
                logger.warn('Supabase Insert Error:', error);
            }
        } catch (dbError) {
            logger.warn('Failed to save analysis to DB:', dbError);
            if (dbError.code === '42P01') {
                logger.warn('Table not found, continuing without persistence');
            }
        }

        // Send resume readiness analysis email (best effort)
        try {
            const { data: user } = await supabaseAdmin
                .from('users')
                .select('email, full_name')
                .eq('id', userId)
                .single();

            if (user?.email) {
                await sendEmail(user.email, 'resumeReadinessAnalyzed', {
                    full_name: user.full_name,
                    score: analysis.score,
                    role: role,
                    ats: analysis.ats_compatibility,
                });
            }
        } catch (emailError) {
            console.error('Failed to send resume readiness analyzed email:', emailError);
        }

        res.json({
            success: true,
            data: {
                id: savedId || Date.now(), // Mock ID if not saved
                role,
                ...analysis,
                createdAt: new Date()
            }
        });

    } catch (error) {
        logger.error('Resume Analysis Controller Error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to analyze resume'
        });
    }
};

/**
 * Get user's past analyses
 */
const getUserAnalyses = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?.userId;

        const { data, error } = await supabaseAdmin
            .from('resume_readiness_analyses')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        // Transform data match frontend expectation
        const formattedData = data.map(item => ({
            id: item.id,
            title: `Resume Analysis for ${item.role}`,
            role: item.role,
            score: item.score,
            status: "Completed",
            date: item.created_at,
            ...item.analysis_data // Include full details if needed or fetch on demand
        }));

        res.json({
            success: true,
            data: formattedData
        });

    } catch (error) {
        logger.error('Error fetching user analyses:', error);

        // Return empty array if table doesn't exist yet
        if (error.code === '42P01') {
            return res.json({ success: true, data: [] });
        }

        res.status(500).json({ success: false, error: 'Failed' });
    }
};

/**
 * Get single analysis by ID
 */
const getAnalysisById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id || req.user?.userId;

        const { data, error } = await supabaseAdmin
            .from('resume_readiness_analyses')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !data) {
            return res.status(404).json({ success: false, error: 'Analysis not found' });
        }

        // Optional security check: ensure user owns this analysis
        if (data.user_id !== userId) {
            return res.status(403).json({ success: false, error: 'Unauthorized' });
        }

        res.json({
            success: true,
            data: {
                id: data.id,
                role: data.role,
                score: data.score,
                date: data.created_at,
                createdAt: data.created_at,
                ...data.analysis_data
            }
        });

    } catch (error) {
        logger.error('Error fetching analysis:', error);
        if (error.code === '42P01') {
            return res.status(404).json({ success: false, error: 'Analysis not found' });
        }
        res.status(500).json({ success: false, error: 'Failed' });
    }
};
/**
 * Delete an analysis
 */
const deleteAnalysis = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id || req.user?.userId;

        const { error } = await supabaseAdmin
            .from('resume_readiness_analyses')
            .delete()
            .eq('id', id)
            .eq('user_id', userId);

        if (error) {
            throw error;
        }

        res.json({
            success: true,
            message: 'Analysis deleted successfully'
        });

    } catch (error) {
        logger.error('Error deleting analysis:', error);
        res.status(500).json({ success: false, error: 'Failed to delete analysis' });
    }
};

module.exports = {
    analyzeResumeCompliance,
    getUserAnalyses,
    getAnalysisById,
    deleteAnalysis
};

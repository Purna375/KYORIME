const { supabaseAdmin } = require('../config/supabase');
const { sendEmail } = require('../services/emailService');

// Helper to pick random items from an array
const pickRandom = (arr, count) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
};

// Generate or Fetch Daily Tasks
const getDailyTasks = async (req, res) => {
    try {
        const userId = req.user.id; // From auth middleware
        const today = new Date().toISOString().split('T')[0];

        // Check if user profile exists first
        const { data: userProfile, error: profileError } = await supabaseAdmin
            .from('users')
            .select('id')
            .eq('id', userId)
            .single();

        if (profileError && profileError.code !== 'PGRST116') {
            throw profileError;
        }

        if (!userProfile) {
            // User profile doesn't exist yet - return empty tasks gracefully
            return res.status(200).json({ 
                success: true, 
                tasks: [],
                message: 'Complete your profile to get daily tasks'
            });
        }

        // 1. Check existing tasks
        const { data: existingTasks, error: fetchError } = await supabaseAdmin
            .from('daily_tasks')
            .select('*')
            .eq('user_id', userId)
            .eq('generated_date', today)
            .order('priority', { ascending: false }); // high first (descending alphanumeric? 'high' > 'medium'. wait, 'h' < 'm'. if we want high first, we need custom sort or just rely on frontend. Let's trust logic)

        if (fetchError) throw fetchError;

        if (existingTasks && existingTasks.length > 0) {
            // Check sorting: priority is 'high', 'medium'. 'medium' > 'high' alphabetically. 
            // We usually want 'High' first. 
            // Let's manual sort to be safe: High first
            const sorted = existingTasks.sort((a, b) => {
                const map = { high: 1, medium: 2, low: 3 };
                return (map[a.priority] || 99) - (map[b.priority] || 99);
            });
            return res.status(200).json({ success: true, tasks: sorted });
        }

        // 2. Generate New Tasks
        // Fetch a batch of coding problems (e.g., first 50) and pick random
        // Since we can't easily do RANDOM() in Supabase-js without RPC, this is a workaround
        const { data: codingProblems, error: codeError } = await supabaseAdmin
            .from('coding_problems')
            .select('problem_id, title, difficulty')
            .limit(50); // Fetching 50 to pick from

        if (codeError) throw codeError;

        // Fetch a batch of quizzes
        const { data: quizzes, error: quizError } = await supabaseAdmin
            .from('quizzes')
            .select('id, title, topic')
            .limit(50);

        if (quizError) throw quizError;

        const selectedCoding = pickRandom(codingProblems || [], 2);
        const selectedQuizzes = pickRandom(quizzes || [], 1); // 1-2 quizzes

        const newTasks = [];

        // Task 1: Coding (High Priority)
        if (selectedCoding.length > 0) {
            newTasks.push({
                user_id: userId,
                generated_date: today,
                task_type: 'coding',
                reference_id: selectedCoding[0].problem_id,
                title: selectedCoding[0].title,
                priority: 'high',
                difficulty: selectedCoding[0].difficulty,
                status: 'Pending'
            });
        }

        // Task 2: Aptitude (Medium Priority)
        if (selectedQuizzes.length > 0) {
            newTasks.push({
                user_id: userId,
                generated_date: today,
                task_type: 'aptitude',
                reference_id: selectedQuizzes[0].id,
                title: selectedQuizzes[0].title || selectedQuizzes[0].topic || 'Daily Aptitude Quiz',
                priority: 'medium',
                difficulty: 'Medium',
                status: 'Pending'
            });
        }

        // Task 3: Coding (Second one, Medium/Low)
        if (selectedCoding.length > 1) {
            newTasks.push({
                user_id: userId,
                generated_date: today,
                task_type: 'coding',
                reference_id: selectedCoding[1].problem_id,
                title: selectedCoding[1].title,
                priority: 'medium',
                difficulty: selectedCoding[1].difficulty,
                status: 'Pending'
            });
        }

        if (newTasks.length === 0) {
            return res.status(200).json({
                success: true,
                tasks: [],
                message: 'No daily tasks available right now. Please try again later.'
            });
        }

        // Insert into DB
        const { data: insertedTasks, error: insertError } = await supabaseAdmin
            .from('daily_tasks')
            .insert(newTasks)
            .select();

        if (insertError) throw insertError;

        // Send daily task reminder email (best effort)
        try {
            const { data: user } = await supabaseAdmin
                .from('users')
                .select('full_name')
                .eq('id', userId)
                .single();

            const userEmail = req.user.email;
            if (userEmail) {
                sendEmail(userEmail, 'dailyTaskReminder', {
                    full_name: user?.full_name || 'User',
                    pendingCount: insertedTasks.length,
                    tasks: insertedTasks.map((task) => ({ title: task.title }))
                }).catch((emailErr) => {
                    console.error('Failed to send daily task reminder email:', emailErr);
                });
            }
        } catch (emailLookupError) {
            console.error('Failed to prepare daily task email:', emailLookupError);
        }

        res.status(200).json({ success: true, tasks: insertedTasks });

    } catch (error) {
        console.error('Error getting daily tasks:', error);
        
        // Handle foreign key constraint errors gracefully
        if (error.code === '23503') {
            return res.status(200).json({ 
                success: true, 
                tasks: [],
                message: 'Unable to generate tasks due to account data mismatch. Please sign out and sign in again.'
            });
        }
        
        res.status(500).json({ 
            success: false, 
            message: 'Server error generating tasks', 
            error: error.message 
        });
    }
};

// Force Regenerate
const generateTasks = async (req, res) => {
    try {
        const userId = req.user.id;
        const today = new Date().toISOString().split('T')[0];

        // Delete existing for today
        const { error: deleteError } = await supabaseAdmin
            .from('daily_tasks')
            .delete()
            .eq('user_id', userId)
            .eq('generated_date', today);

        if (deleteError) throw deleteError;

        // Call getDailyTasks logic
        return getDailyTasks(req, res);
    } catch (error) {
        console.error('Error generating tasks:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
}

// Get Single Task Details (for Activity Page)
const getTaskDetail = async (req, res) => {
    try {
        const { taskId } = req.params;

        // Get the task generic info
        const { data: task, error: taskError } = await supabaseAdmin
            .from('daily_tasks')
            .select('*')
            .eq('id', taskId)
            .single();

        if (taskError || !task) return res.status(404).json({ message: 'Task not found' });

        let content = null;

        // Fetch actual content based on Type
        if (task.task_type === 'coding') {
            const { data: p, error: pError } = await supabaseAdmin
                .from('coding_problems')
                .select('*')
                .eq('problem_id', task.reference_id)
                .single();
            if (!pError) content = p;
        } else if (task.task_type === 'aptitude') {
            const { data: q, error: qError } = await supabaseAdmin
                .from('quizzes')
                .select('*')
                .eq('id', task.reference_id)
                .single();

            if (!qError && q) {
                // Fetch first question for this quiz
                const { data: questions, error: qQsError } = await supabaseAdmin
                    .from('quiz_questions')
                    .select('*')
                    .eq('quiz_id', q.id)
                    .limit(1);

                if (questions && questions.length > 0) {
                    const questionRow = questions[0];
                    let opts = [];
                    let correctIdx = -1;

                    // Handle different possible structures of 'options'
                    if (Array.isArray(questionRow.options)) {
                        opts = questionRow.options.map(o => (typeof o === 'string' ? o : o.text));

                        // Find correct index
                        if (typeof questionRow.options[0] === 'object') {
                            correctIdx = questionRow.options.findIndex(o => o.isCorrect || o.is_correct);
                        } else {
                            // If simple strings, check correct_answer string match
                            correctIdx = opts.indexOf(questionRow.correct_answer);
                        }
                    }

                    content = {
                        ...q,
                        question: questionRow.question_text,
                        options: opts,
                        correct_option: correctIdx >= 0 ? correctIdx : 0
                    };
                } else {
                    // No questions found, pass partial content so frontend presumably shows error or mock
                    content = q;
                }
            }
        }

        res.status(200).json({ success: true, task, content });
    } catch (error) {
        console.error('Error fetching task details:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// Complete a task
const completeTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const userId = req.user.id;
        // const { score } = req.body; // Unused for now

        const { data: updatedTask, error } = await supabaseAdmin
            .from('daily_tasks')
            .update({ status: 'Completed', completed_at: new Date().toISOString() })
            .eq('id', taskId)
            .eq('user_id', userId)
            .select('id, title')
            .single();

        if (error) throw error;

        // Send task completed email (best effort)
        try {
            const { data: user } = await supabaseAdmin
                .from('users')
                .select('full_name')
                .eq('id', userId)
                .single();

            const userEmail = req.user.email;
            if (userEmail) {
                sendEmail(userEmail, 'dailyTaskCompleted', {
                    full_name: user?.full_name || 'User',
                    title: updatedTask?.title || 'Daily Task'
                }).catch((emailErr) => {
                    console.error('Failed to send daily task completion email:', emailErr);
                });
            }
        } catch (emailLookupError) {
            console.error('Failed to prepare daily task completion email:', emailLookupError);
        }

        res.status(200).json({ success: true, message: 'Task completed' });
    } catch (error) {
        console.error('Error completing task:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

module.exports = { getDailyTasks, generateTasks, getTaskDetail, completeTask };

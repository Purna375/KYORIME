require('dotenv').config();
const { supabaseAdmin } = require('./src/config/supabase');
(async () => {
    try {
        let errs = {};
        
        let r1 = await supabaseAdmin.from('user_profiles').select('id').limit(1);
        errs.user_profiles = r1.error;
        
        let r2 = await supabaseAdmin.from('daily_tasks').select('id').limit(1);
        errs.daily_tasks = r2.error;
        
        let r3 = await supabaseAdmin.from('coding_problems').select('problem_id').limit(1);
        errs.coding_problems = r3.error;
        
        let r4 = await supabaseAdmin.from('quizzes').select('id').limit(1);
        errs.quizzes = r4.error;
        
        console.log(JSON.stringify(errs, null, 2));
    } catch(e) {
        console.error(e);
    }
    process.exit(0);
})();

require('dotenv').config();
const { supabaseAdmin } = require('./src/config/supabase');
(async () => {
   const { data, error } = await supabaseAdmin.from('users').select('*').limit(1);
   console.log('Users Data:', data);
   console.log('Error:', error);
})();

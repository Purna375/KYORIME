const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function createPlacementOfficer() {
  try {
    // Hash password
    const hashedPassword = await bcrypt.hash('officer123', 10);
    
    // Create in auth.users first
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: 'officer@college.edu',
      password: 'officer123',
      email_confirm: true,
      user_metadata: {
        role: 'placement_officer',
        full_name: 'Test Officer'
      }
    });

    if (authError) {
      console.error('Auth creation error:', authError);
      return;
    }

    console.log('✓ Auth user created:', authData.user.id);

    // Create in placement_officers table
    const { data, error } = await supabase
      .from('placement_officers')
      .insert({
        auth_user_id: authData.user.id,
        college_id: 1, // Update this with your college_id
        name: 'Test Officer',
        email: 'officer@college.edu',
        phone: '9876543210',
        password_hash: hashedPassword,
        is_active: true
      })
      .select()
      .single();

    if (error) {
      console.error('Officer creation error:', error);
      return;
    }

    console.log('✓ Placement officer created successfully!');
    console.log('\nLogin credentials:');
    console.log('Email: officer@college.edu');
    console.log('Password: officer123');
    console.log('\nAccess portal at: https://kyorime-tnze.vercel.app');
    
  } catch (err) {
    console.error('Error:', err.message);
  }
}

createPlacementOfficer();

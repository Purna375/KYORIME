require('dotenv').config({ path: '../.env' }); // Adjust path to .env
const { pool } = require('../src/config/database');

const createTables = async () => {
    try {
        console.log('Connecting to database...');
        const client = await pool.connect();
        console.log('Connected!');

        const query = `
            -- Create competitions table
            CREATE TABLE IF NOT EXISTS competitions (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                title VARCHAR(255) NOT NULL,
                type VARCHAR(50) NOT NULL,
                organized_by VARCHAR(255) DEFAULT 'Admin',
                start_date TIMESTAMP WITH TIME ZONE NOT NULL,
                end_date TIMESTAMP WITH TIME ZONE NOT NULL,
                status VARCHAR(20) DEFAULT 'upcoming',
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );

            -- Create competition_sections table
            CREATE TABLE IF NOT EXISTS competition_sections (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                competition_id UUID REFERENCES competitions(id) ON DELETE CASCADE,
                section_order INTEGER NOT NULL,
                type VARCHAR(50) NOT NULL,
                question_count INTEGER NOT NULL DEFAULT 10,
                difficulty VARCHAR(20) NOT NULL DEFAULT 'Medium',
                topics TEXT,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );

            -- Indexes
            CREATE INDEX IF NOT EXISTS idx_competitions_status ON competitions(status);
            CREATE INDEX IF NOT EXISTS idx_competition_sections_comp_id ON competition_sections(competition_id);
            
            -- Grant access to authenticated and anon roles for supabase-js client
            GRANT ALL ON competitions TO postgres, anon, authenticated, service_role;
            GRANT ALL ON competition_sections TO postgres, anon, authenticated, service_role;
        `;

        await client.query(query);
        console.log('✅ Competitions Tables created successfully');
        client.release();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating tables:', error);
        process.exit(1);
    }
};

createTables();

/**
 * PostgreSQL Database Configuration
 * Used for coding practice module (direct SQL access)
 * 
 * Constructs PostgreSQL connection string from Supabase environment variables
 */

const { Pool } = require('pg');

let pool;

try {
    // Extract project reference from SUPABASE_URL
    const supabaseUrl = process.env.SUPABASE_URL;
    let connectionString;

    if (process.env.DATABASE_URL) {
        // Use explicit DATABASE_URL if provided
        connectionString = process.env.DATABASE_URL;
    } else if (supabaseUrl) {
        // Construct from SUPABASE_URL
        // Format: https://zlwotraluaqpxyynvxhf.supabase.co
        const projectRef = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1];

        if (!projectRef) {
            // Don't throw, just warn
            console.warn('⚠️ Invalid SUPABASE_URL format for Direct SQL');
        } else {
            // Get database password from environment
            const dbPassword = process.env.SUPABASE_DB_PASSWORD || process.env.POSTGRES_PASSWORD;

            // Get region from environment or default to us-east-1
            // Common regions: ap-south-1 (Mumbai), us-east-1 (N. Virginia), eu-central-1 (Frankfurt)
            const dbRegion = process.env.SUPABASE_REGION || 'aws-0-us-east-1';

            if (!dbPassword) {
                console.error('❌ CRITICAL: No database password found. You MUST set SUPABASE_DB_PASSWORD or DATABASE_URL in backend/.env');
            }

            // Construct PostgreSQL connection string for Supabase
            // Fallback to pooler if direct not available, but try to be safe
            // Note: If password is missing, this WILL fail with "Tenant or user not found" or Auth error
            connectionString = `postgresql://postgres.${projectRef}:${dbPassword || 'placeholder'}@${dbRegion}.pooler.supabase.com:6543/postgres`;

            console.log(`🔌 Attempting DB Connection to: ${dbRegion} (Ref: ${projectRef})`);
        }
    }

    if (!connectionString) {
        console.warn("⚠️ Postgres Connection String could not be determined. Direct SQL features may fail.");
        throw new Error("Missing connection string");
    }

    // Create PostgreSQL connection pool
    pool = new Pool({
        connectionString,
        ssl: {
            rejectUnauthorized: false  // Required for Supabase SSL
        },
        max: 20,  // Maximum number of clients in the pool
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
    });

    // Test connection
    pool.on('connect', () => {
        console.log('✓ PostgreSQL pool connected for coding practice');
    });

    pool.on('error', (err) => {
        console.error('Unexpected error on database client:', err);
    });

} catch (error) {
    console.error("⚠️ Database Initialization Warning:", error.message);
    // Create a dummy pool that throws when used, but allows server to start
    pool = {
        connect: async () => { throw new Error("Database not initialized correctly: " + error.message); },
        query: async () => { throw new Error("Database not initialized correctly: " + error.message); },
        on: () => { }
    };
}

module.exports = { pool };

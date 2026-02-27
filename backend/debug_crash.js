require('dotenv').config();
console.log("Starting Debug...");

try {
    console.log("1. Checking Database Config...");
    require('./src/config/database');

    console.log("2. Checking Supabase Config...");
    require('./src/config/supabase');

    console.log("3. Checking Competition Controller...");
    require('./src/controllers/competitionController');

    console.log("4. Checking Competition Routes...");
    require('./src/routes/competitionRoutes');

    console.log("5. Checking Server...");
    require('./src/server');

    console.log("✅ All Modules Loaded Successfully");
} catch (error) {
    console.error("❌ CRASH DETECTED:");
    console.error(error);
}

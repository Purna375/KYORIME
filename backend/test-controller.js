require('dotenv').config();

// Test loading the controller
try {
    const ctrl = require('./src/controllers/aiLearningController');
    console.log('✓ Controller loaded successfully');
    console.log('Exports:', Object.keys(ctrl));
    console.log('generateCourseLayout:', typeof ctrl.generateCourseLayout);
    console.log('updateChapter:', typeof ctrl.updateChapter);
    console.log('generateCourseContent:', typeof ctrl.generateCourseContent);

    if (typeof ctrl.generateCourseLayout !== 'function') {
        console.error('ERROR: generateCourseLayout is not a function!');
        console.error('Value:', ctrl.generateCourseLayout);
    }
} catch (error) {
    console.error('✗ Error loading controller:');
    console.error(error.message);
    console.error(error.stack);
}

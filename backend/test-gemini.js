require('dotenv').config();
const { generateCourseLayout } = require('./src/services/geminiService');

async function test() {
    console.log('Testing Gemini Service...');
    if (!process.env.GROQ_API_KEY) {
        console.error('ERROR: GROQ_API_KEY is missing in .env');
        return;
    }
    console.log('GROQ_API_KEY is present (length: ' + process.env.GROQ_API_KEY.length + ')');

    try {
        const layout = await generateCourseLayout({
            topic: 'Python Basics',
            description: 'A test course',
            level: 'Beginner',
            duration: '1 hour',
            numberOfChapters: 2,
            videoIncluded: false
        });
        console.log('SUCCESS: Generated layout:', JSON.stringify(layout, null, 2));

        console.log('\nTesting Chapter Content Generation...');
        const { generateChapterContent } = require('./src/services/geminiService');
        const content = await generateChapterContent({
            courseName: 'Python Basics',
            chapterName: 'Introduction to Python',
            chapterAbout: 'Basics of Python variables',
            level: 'Beginner',
            topic: 'Python'
        });
        console.log('SUCCESS: Generated chapter content length:', content.content.length);

    } catch (error) {
        console.error('FAILURE:', error.message);
    }
}

test();

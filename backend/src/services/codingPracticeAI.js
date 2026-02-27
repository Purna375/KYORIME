/**
 * Coding Practice AI Service
 * 
 * Handles AI-powered problem generation and feedback using Groq API.
 * AI is ONLY used for:
 * 1. Generating role-based coding problems
 * 2. Providing feedback after rule-based evaluation
 * 
 * AI is NEVER used for:
 * - Judging code correctness (handled by Judge0 + test cases)
 * - Scoring (handled by rule-based scoring algorithm)
 */

const Groq = require('groq-sdk');

class CodingPracticeAI {
    constructor() {
        this.groq = new Groq({
            apiKey: process.env.GROQ_API_KEY
        });
        this.model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
    }

    /**
     * Generate a role-based coding problem using AI    
     * @param {Object} params - Generation parameters
     * @param {string} params.role - Job role (e.g., "Backend Developer")
     * @param {string} params.competitionType - Competition type (e.g., "CodeVita")
     * @param {string} params.difficulty - Difficulty level (Easy/Medium/Hard)
     * @param {string} params.category - Problem category (Arrays, DP, etc.)
     * @returns {Promise<Object>} Generated problem with test cases
     */
    async generateProblem({ role, competitionType, difficulty, category }) {
        const prompt = this._buildProblemGenerationPrompt({
            role,
            competitionType,
            difficulty,
            category
        });

        try {
            const completion = await this.groq.chat.completions.create({
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert coding problem creator for technical interviews and competitive programming. You generate well-structured, realistic problems with comprehensive test cases.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                model: this.model,
                temperature: 0.7,
                max_tokens: 3000,
                response_format: { type: 'json_object' }
            });

            const problemData = JSON.parse(completion.choices[0].message.content);
            
            // Validate and structure the response
            return this._validateAndStructureProblem(problemData);
        } catch (error) {
            console.error('Error generating problem:', error);
            throw new Error('Failed to generate coding problem: ' + error.message);
        }
    }

    /**
     * Generate AI feedback for a submission
     * @param {Object} params - Feedback parameters
     * @param {Object} params.problem - Problem details
     * @param {string} params.code - User's submitted code
     * @param {string} params.language - Programming language
     * @param {Array} params.testResults - Array of test case results
     * @param {number} params.score - Final score (0-100)
     * @returns {Promise<Object>} AI-generated feedback
     */
    async generateFeedback({ problem, code, language, testResults, score }) {
        const prompt = this._buildFeedbackPrompt({
            problem,
            code,
            language,
            testResults,
            score
        });

        try {
            const completion = await this.groq.chat.completions.create({
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert coding mentor who provides constructive, detailed feedback on code submissions. Focus on logic errors, optimization opportunities, best practices, and learning guidance.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                model: this.model,
                temperature: 0.6,
                max_tokens: 2000,
                response_format: { type: 'json_object' }
            });

            const feedbackData = JSON.parse(completion.choices[0].message.content);
            
            return this._validateAndStructureFeedback(feedbackData);
        } catch (error) {
            console.error('Error generating feedback:', error);
            throw new Error('Failed to generate feedback: ' + error.message);
        }
    }

    /**
     * Build problem generation prompt
     */
    _buildProblemGenerationPrompt({ role, competitionType, difficulty, category }) {
        return `Generate a coding problem for the following requirements:

**Role:** ${role}
**Competition Type:** ${competitionType || 'General'}
**Difficulty:** ${difficulty}
**Category:** ${category || 'General'}

Create a realistic, well-structured coding problem that would be appropriate for this role and difficulty level.

**Requirements:**
1. The problem should be relevant to ${role} skills and scenarios
2. Include a clear problem statement with context
3. Provide detailed input/output format specifications
4. Include realistic constraints
5. Generate exactly 6 test cases:
   - 2 sample test cases (shown in problem description)
   - 2 public test cases (basic validation)
   - 2 private test cases (edge cases, complex scenarios)
6. Each test case must have:
   - Clear input
   - Expected output
   - Optional explanation

**Format your response as JSON with this exact structure:**
{
  "title": "Problem title (max 100 chars)",
  "description": "Detailed problem description with context and examples",
  "difficulty": "${difficulty}",
  "category": "${category || 'Algorithms'}",
  "inputFormat": "Detailed input format specification",
  "outputFormat": "Detailed output format specification",
  "constraints": "All constraints (time, space, input ranges)",
  "timeLimit": 2000,
  "memoryLimit": 256000,
  "sampleTestCases": [
    {
      "input": "Sample input 1",
      "output": "Expected output 1",
      "explanation": "Why this output?"
    },
    {
      "input": "Sample input 2",
      "output": "Expected output 2",
      "explanation": "Why this output?"
    }
  ],
  "publicTestCases": [
    {
      "input": "Public test input 1",
      "output": "Expected output 1"
    },
    {
      "input": "Public test input 2",
      "output": "Expected output 2"
    }
  ],
  "privateTestCases": [
    {
      "input": "Private test input 1 (edge case)",
      "output": "Expected output 1"
    },
    {
      "input": "Private test input 2 (complex case)",
      "output": "Expected output 2"
    }
  ],
  "hints": [
    "Hint 1 (optional)",
    "Hint 2 (optional)"
  ],
  "topics": ["Topic1", "Topic2"],
  "starterCode": {
    "python": "Python starter code template",
    "javascript": "JavaScript starter code template",
    "java": "Java starter code template",
    "cpp": "C++ starter code template"
  }
}

Make the problem realistic, engaging, and appropriate for ${role} at ${difficulty} level.`;
    }

    /**
     * Build feedback generation prompt
     */
    _buildFeedbackPrompt({ problem, code, language, testResults, score }) {
        const passedTests = testResults.filter(t => t.status === 'Accepted').length;
        const totalTests = testResults.length;
        const failedTests = testResults.filter(t => t.status !== 'Accepted');

        return `Provide detailed, constructive feedback for this coding submission:

**Problem:**
Title: ${problem.title}
Description: ${problem.description}

**Submitted Code (${language}):**
\`\`\`${language}
${code}
\`\`\`

**Evaluation Results:**
- Score: ${score}/100
- Tests Passed: ${passedTests}/${totalTests}
- Failed Tests: ${failedTests.length}

**Failed Test Case Details:**
${failedTests.map((test, idx) => `
Test ${idx + 1}:
- Status: ${test.status}
- Expected Output: ${test.expected_output}
- Actual Output: ${test.actual_output || 'N/A'}
- Error: ${test.error_message || 'N/A'}
`).join('\n')}

**Your Task:**
Analyze the code and provide comprehensive feedback to help the user improve.

**Format your response as JSON with this exact structure:**
{
  "overallAnalysis": "Brief overview of the submission quality and approach (2-3 sentences)",
  "correctnessFeedback": "Detailed analysis of logic errors, why tests failed, and how to fix them (if any failures)",
  "optimizationSuggestions": "Performance improvements, better algorithms, time/space complexity analysis",
  "bestPractices": "Code quality suggestions: naming, structure, readability, language-specific best practices",
  "edgeCasesMissed": "Edge cases or scenarios the code doesn't handle properly",
  "strengths": [
    "Strength 1: What the user did well",
    "Strength 2: Good practices observed"
  ],
  "weaknesses": [
    "Weakness 1: Area needing improvement",
    "Weakness 2: Common mistake made"
  ],
  "recommendedTopics": [
    "Topic 1 to study",
    "Topic 2 to review"
  ],
  "nextSteps": "Specific actionable advice for improvement (2-3 sentences)",
  "encouragement": "Positive, motivating closing message"
}

Be specific, constructive, and educational. Focus on helping the user learn and improve.`;
    }

    /**
     * Validate and structure generated problem
     */
    _validateAndStructureProblem(problemData) {
        // Ensure all required fields exist
        const required = ['title', 'description', 'inputFormat', 'outputFormat', 'constraints'];
        for (const field of required) {
            if (!problemData[field]) {
                throw new Error(`Missing required field: ${field}`);
            }
        }

        // Ensure test cases exist
        if (!problemData.sampleTestCases || problemData.sampleTestCases.length < 2) {
            throw new Error('At least 2 sample test cases required');
        }
        if (!problemData.publicTestCases || problemData.publicTestCases.length < 2) {
            throw new Error('At least 2 public test cases required');
        }
        if (!problemData.privateTestCases || problemData.privateTestCases.length < 2) {
            throw new Error('At least 2 private test cases required');
        }

        return {
            title: problemData.title,
            description: problemData.description,
            difficulty: problemData.difficulty,
            category: problemData.category || 'Algorithms',
            inputFormat: problemData.inputFormat,
            outputFormat: problemData.outputFormat,
            constraints: problemData.constraints,
            timeLimit: problemData.timeLimit || 2000,
            memoryLimit: problemData.memoryLimit || 256000,
            sampleTestCases: problemData.sampleTestCases,
            publicTestCases: problemData.publicTestCases,
            privateTestCases: problemData.privateTestCases,
            hints: problemData.hints || [],
            topics: problemData.topics || [],
            starterCode: problemData.starterCode || {}
        };
    }

    /**
     * Validate and structure generated feedback
     */
    _validateAndStructureFeedback(feedbackData) {
        return {
            overallAnalysis: feedbackData.overallAnalysis || '',
            correctnessFeedback: feedbackData.correctnessFeedback || '',
            optimizationSuggestions: feedbackData.optimizationSuggestions || '',
            bestPractices: feedbackData.bestPractices || '',
            edgeCasesMissed: feedbackData.edgeCasesMissed || '',
            strengths: feedbackData.strengths || [],
            weaknesses: feedbackData.weaknesses || [],
            recommendedTopics: feedbackData.recommendedTopics || [],
            nextSteps: feedbackData.nextSteps || '',
            encouragement: feedbackData.encouragement || 'Keep practicing! Every submission is a learning opportunity.'
        };
    }

    /**
     * Generate multiple problems for a role
     * @param {Object} params - Generation parameters
     * @param {string} params.role - Job role
     * @param {number} params.count - Number of problems to generate
     * @param {Object} params.distribution - Difficulty distribution {easy: n, medium: n, hard: n}
     * @returns {Promise<Array>} Array of generated problems
     */
    async generateProblemSet({ role, count = 5, distribution = { easy: 2, medium: 2, hard: 1 } }) {
        const problems = [];
        const categories = ['Arrays', 'Strings', 'Dynamic Programming', 'Graphs', 'Trees', 'Hash Tables', 'Sorting', 'Design'];

        try {
            // Generate problems based on distribution
            for (const [difficulty, num] of Object.entries(distribution)) {
                for (let i = 0; i < num; i++) {
                    const category = categories[Math.floor(Math.random() * categories.length)];
                    const problem = await this.generateProblem({
                        role,
                        competitionType: 'General',
                        difficulty: difficulty.charAt(0).toUpperCase() + difficulty.slice(1),
                        category
                    });
                    problems.push(problem);
                    
                    // Add small delay to avoid rate limiting
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            }

            return problems;
        } catch (error) {
            console.error('Error generating problem set:', error);
            throw error;
        }
    }
}

module.exports = new CodingPracticeAI();

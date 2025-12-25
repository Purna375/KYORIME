// pages/api/quizzes/result.js
// TODO: Implement Supabase auth for API routes
// import { getAuth } from "@/contexts/AuthContext/server";
import { db } from "@/utils/db";

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const auth = getAuth(req);
    
    // Check if user is authenticated
    if (!auth.userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { quizId, score, totalQuestions, timeSpent, answers } = req.body;

    // Validate required fields
    if (!quizId || score === undefined || !totalQuestions || timeSpent === undefined || !answers) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Get a database connection
    const connection = await db.getConnection();
    
    try {
      // Check if the quiz exists and belongs to the user
      const [quizzes] = await connection.query(
        'SELECT * FROM quizzes WHERE id = ? AND clerk_user_id = ?',
        [quizId, auth.userId]
      );

      if (quizzes.length === 0) {
        return res.status(404).json({ message: 'Quiz not found or not owned by user' });
      }

      // Format answers as JSON
      const answersJson = JSON.stringify(answers);

      // Insert quiz result
      const [result] = await connection.query(
        `INSERT INTO quiz_results 
         (clerk_user_id, quiz_id, score, total_questions, time_spent, answers) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [auth.userId, quizId, score, totalQuestions, timeSpent, answersJson]
      );

      return res.status(200).json({ 
        success: true, 
        resultId: result.insertId,
        message: 'Quiz results saved successfully' 
      });
    } finally {
      // Release the connection
      connection.release();
    }
  } catch (error) {
    console.error('Error saving quiz result:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

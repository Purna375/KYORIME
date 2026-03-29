import { useAuth } from '@/contexts/AuthContext';

// Mock data storage
let mockResumes = [
  {
    id: '1',
    title: 'Software Engineer Resume',
    content: {
      personalInfo: {
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+1 (555) 123-4567',
        location: 'San Francisco, CA',
        linkedin: 'https://linkedin.com/in/johndoe',
        website: 'https://johndoe.dev'
      },
      summary: 'Experienced software engineer with 5+ years of expertise in full-stack development...',
      experience: [
        {
          company: 'Tech Corp',
          position: 'Senior Software Engineer',
          startDate: '2022-01',
          endDate: 'Present',
          description: 'Led development of scalable web applications using React and Node.js...'
        }
      ],
      education: [
        {
          institution: 'University of California',
          degree: 'Bachelor of Science in Computer Science',
          graduationDate: '2020'
        }
      ],
      skills: ['JavaScript', 'React', 'Node.js', 'Python', 'AWS']
    },
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  }
];

let mockCoverLetters = [
  {
    id: '1',
    title: 'Software Engineer Cover Letter',
    content: 'Dear Hiring Manager,\n\nI am writing to express my interest in the Software Engineer position...',
    jobTitle: 'Software Engineer',
    companyName: 'Tech Corp',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  }
];

let mockQuizzes = [
  {
    id: '1',
    title: 'JavaScript Fundamentals Quiz',
    description: 'Test your knowledge of JavaScript basics',
    questions: [
      {
        id: 'q1',
        question: 'What is the output of typeof null?',
        options: ['null', 'undefined', 'object', 'boolean'],
        correctAnswer: 2,
        explanation: 'typeof null returns "object" due to a historical bug in JavaScript.'
      },
      {
        id: 'q2',
        question: 'Which of the following is NOT a JavaScript data type?',
        options: ['string', 'boolean', 'integer', 'undefined'],
        correctAnswer: 2,
        explanation: 'JavaScript has number type, not separate integer type.'
      }
    ],
    createdAt: '2024-01-15T10:00:00Z'
  }
];

let mockQuizResults = [
  {
    id: '1',
    quizId: '1',
    score: 85,
    totalQuestions: 10,
    answers: [
      { questionId: 'q1', selectedAnswer: 2, isCorrect: true },
      { questionId: 'q2', selectedAnswer: 2, isCorrect: true }
    ],
    completedAt: '2024-01-16T14:30:00Z'
  }
];

// Mock AI responses
const mockAIResponses = {
  enhanceContent: {
    enhanced: 'This is an enhanced version of your content with improved grammar and structure.',
    suggestions: ['Consider adding more specific examples', 'Use action verbs']
  },
  generateSection: {
    content: 'Generated content for this section based on your profile information.'
  },
  generateCoverLetter: {
    content: 'Dear Hiring Manager,\n\nI am excited to apply for this position...'
  }
};

// Utility function to simulate API delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Hook to get mock API instance
export const useApi = () => {
  const { user, backendToken } = useAuth();
  const userId = user?.id;

  const getToken = () => backendToken || (typeof window !== 'undefined' ? localStorage.getItem('backend_token') : null);

  const getHeaders = () => {
    const token = getToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
  };

  // Mock user data
  const mockUser = {
    id: userId || 'mock-user-id',
    email: 'user@example.com',
    name: 'Mock User',
    createdAt: '2024-01-01T00:00:00Z'
  };

  // Auth API functions
  const authApi = {
    syncUser: async () => {
      await delay();
      return { success: true, user: mockUser };
    },

    getCurrentUser: async () => {
      await delay();
      return mockUser;
    }
  };

  // Resume API functions
  const resumeApi = {
    createResume: async (resumeData) => {
      await delay();
      const newResume = {
        id: Date.now().toString(),
        ...resumeData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      mockResumes.push(newResume);
      return newResume;
    },

    getResumes: async () => {
      await delay();
      return mockResumes;
    },

    getResumeById: async (id) => {
      await delay();
      const resume = mockResumes.find(r => r.id === id);
      if (!resume) throw new Error('Resume not found');
      return resume;
    },

    updateResume: async (id, resumeData) => {
      await delay();
      const index = mockResumes.findIndex(r => r.id === id);
      if (index === -1) throw new Error('Resume not found');
      mockResumes[index] = { ...mockResumes[index], ...resumeData, updatedAt: new Date().toISOString() };
      return mockResumes[index];
    },

    deleteResume: async (id) => {
      await delay();
      const index = mockResumes.findIndex(r => r.id === id);
      if (index === -1) throw new Error('Resume not found');
      mockResumes.splice(index, 1);
      return { success: true };
    }
  };

  // Cover Letter API functions
  const coverLetterApi = {
    createCoverLetter: async (coverLetterData) => {
      await delay();
      const newCoverLetter = {
        id: Date.now().toString(),
        ...coverLetterData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      mockCoverLetters.push(newCoverLetter);
      return newCoverLetter;
    },

    getCoverLetters: async () => {
      await delay();
      return mockCoverLetters;
    },

    getCoverLetterById: async (id) => {
      await delay();
      const coverLetter = mockCoverLetters.find(c => c.id === id);
      if (!coverLetter) throw new Error('Cover letter not found');
      return coverLetter;
    },

    updateCoverLetter: async (id, coverLetterData) => {
      await delay();
      const index = mockCoverLetters.findIndex(c => c.id === id);
      if (index === -1) throw new Error('Cover letter not found');
      mockCoverLetters[index] = { ...mockCoverLetters[index], ...coverLetterData, updatedAt: new Date().toISOString() };
      return mockCoverLetters[index];
    },

    deleteCoverLetter: async (id) => {
      await delay();
      const index = mockCoverLetters.findIndex(c => c.id === id);
      if (index === -1) throw new Error('Cover letter not found');
      mockCoverLetters.splice(index, 1);
      return { success: true };
    }
  };

  // Quiz API functions
  const quizApi = {
    createQuiz: async (quizData) => {
      await delay();
      const newQuiz = {
        id: Date.now().toString(),
        ...quizData,
        createdAt: new Date().toISOString()
      };
      mockQuizzes.push(newQuiz);
      return newQuiz;
    },

    getQuizzes: async () => {
      await delay();
      return mockQuizzes;
    },

    getQuizById: async (id) => {
      await delay();
      const quiz = mockQuizzes.find(q => q.id === id);
      if (!quiz) throw new Error('Quiz not found');
      return quiz;
    },

    updateQuiz: async (id, quizData) => {
      await delay();
      const index = mockQuizzes.findIndex(q => q.id === id);
      if (index === -1) throw new Error('Quiz not found');
      mockQuizzes[index] = { ...mockQuizzes[index], ...quizData };
      return mockQuizzes[index];
    },

    deleteQuiz: async (id) => {
      await delay();
      const index = mockQuizzes.findIndex(q => q.id === id);
      if (index === -1) throw new Error('Quiz not found');
      mockQuizzes.splice(index, 1);
      return { success: true };
    },

    saveQuizResult: async (id, resultData) => {
      await delay();
      const newResult = {
        id: Date.now().toString(),
        quizId: id,
        ...resultData,
        completedAt: new Date().toISOString()
      };
      mockQuizResults.push(newResult);
      return newResult;
    },

    getQuizResults: async () => {
      await delay();
      return mockQuizResults;
    },

    getQuizAnalysis: async (quizId, data) => {
      await delay();
      return {
        analysis: 'Mock analysis of your quiz performance',
        strengths: ['Good understanding of basics'],
        areasForImprovement: ['Need to practice more advanced topics'],
        recommendations: ['Review documentation', 'Take practice quizzes']
      };
    }
  };

  // AI API functions
  const aiApi = {
    enhanceContent: async (sectionType, currentText) => {
      await delay(1000); // Simulate AI processing time
      return mockAIResponses.enhanceContent;
    },

    generateSection: async (sectionType, userInfo) => {
      await delay(1500); // Simulate AI processing time
      return mockAIResponses.generateSection;
    },

    generateCoverLetter: async (formData) => {
      await delay(2000); // Simulate AI processing time
      return mockAIResponses.generateCoverLetter;
    }
  };

  // Real Quiz API
  const realQuizApi = {
    generate: async (quizData) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/quiz/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quizData),
      });
      if (!response.ok) throw new Error('Failed to generate quiz');
      return response.json();
    },

    getQuiz: async (quizId) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/quiz/${quizId}`);
      if (!response.ok) throw new Error('Failed to fetch quiz');
      return response.json();
    },

    getQuestions: async (quizId) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/quiz/${quizId}/questions`);
      if (!response.ok) throw new Error('Failed to fetch questions');
      return response.json();
    },

    submit: async (submissionData) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/quiz/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData),
      });
      if (!response.ok) throw new Error('Failed to submit quiz');
      return response.json();
    },

    getUserAttempts: async (userId) => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/quiz/user/${userId}/attempts`);
        if (!response.ok) {
          // Return empty array instead of throwing error
          console.warn('No quiz attempts found');
          return { success: true, attempts: [] };
        }
        return response.json();
      } catch (error) {
        console.error('Error fetching attempts:', error);
        return { success: true, attempts: [] };
      }
    },
  };

  // Competition API
  const competitionApi = {
    getCompetitions: async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/competitions`);
        if (!response.ok) throw new Error('Failed to fetch competitions');
        return response.json();
      } catch (error) {
        console.error('Error fetching competitions:', error);
        return { success: false, data: [] };
      }
    },
    getCompetitionById: async (id) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/competitions/${id}`);
      if (!response.ok) throw new Error('Failed to fetch competition');
      return response.json();
    },
    submitCompetition: async (id, answers, timeTaken) => {
      console.log(`[API] Submitting competition ${id}`, { answers, timeTaken });
      const url = `${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/competitions/${id}/submit`;
      const headers = getHeaders();
      console.log(`[API] URL: ${url}`);
      console.log(`[API] Headers:`, headers);

      const response = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ answers, timeTaken }),
      });
      if (!response.ok) throw new Error('Failed to submit competition');
      return response.json();
    }
  };

  return { authApi, resumeApi, coverLetterApi, aiApi, quizApi, realQuizApi, competitionApi };
};

export default useApi;

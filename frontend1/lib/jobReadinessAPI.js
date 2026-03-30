/**
 * Job Readiness API Client
 * Handles all API calls related to the job readiness assessment system
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api';

const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('backend_token') : null;
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const profileAPI = {
  /**
   * Get user profile
   */
  getProfile: async () => {
    const response = await fetch(`${API_BASE_URL}/profile/profile`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  /**
   * Create or update user profile
   */
  upsertProfile: async (profileData) => {
    const response = await fetch(`${API_BASE_URL}/profile/profile`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(profileData)
    });
    return response.json();
  },

  /**
   * Check onboarding status
   */
  checkOnboardingStatus: async () => {
    const response = await fetch(`${API_BASE_URL}/profile/onboarding/status`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  /**
   * Mark onboarding as complete
   */
  completeOnboarding: async () => {
    const response = await fetch(`${API_BASE_URL}/profile/onboarding/complete`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return response.json();
  },

  /**
   * Get all available job roles
   */
  getJobRoles: async () => {
    const response = await fetch(`${API_BASE_URL}/profile/roles`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  /**
   * Get user's selected roles
   */
  getUserRoles: async () => {
    const response = await fetch(`${API_BASE_URL}/profile/user-roles`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  /**
   * Select a job role
   */
  selectRole: async (roleId, isPrimary = true) => {
    const response = await fetch(`${API_BASE_URL}/profile/select-role`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        role_id: roleId,
        is_primary: isPrimary
      })
    });
    return response.json();
  }
};

export const assessmentAPI = {
  /**
   * Get assessment questions for a role
   */
  getQuestions: async (roleId) => {
    const response = await fetch(`${API_BASE_URL}/assessment/questions/${roleId}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  /**
   * Start a new assessment
   */
  startAssessment: async (roleId, assessmentType = 'initial') => {
    const response = await fetch(`${API_BASE_URL}/assessment/start`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        role_id: roleId,
        assessment_type: assessmentType
      })
    });
    return response.json();
  },

  /**
   * Submit assessment answers
   */
  submitAssessment: async (assessmentId, answers, timeTaken) => {
    const response = await fetch(`${API_BASE_URL}/assessment/submit`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        assessment_id: assessmentId,
        answers: answers,
        time_taken: timeTaken
      })
    });
    return response.json();
  },

  /**
   * Get user's job readiness score
   */
  getScore: async (roleId = null) => {
    const url = roleId 
      ? `${API_BASE_URL}/assessment/score/${roleId}`
      : `${API_BASE_URL}/assessment/score`;
    
    const response = await fetch(url, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  /**
   * Get assessment history
   */
  getHistory: async () => {
    const response = await fetch(`${API_BASE_URL}/assessment/history`, {
      headers: getAuthHeaders()
    });
    return response.json();
  }
};

// Utility functions
export const jobReadinessUtils = {
  /**
   * Format score for display
   */
  formatScore: (score) => {
    return Math.round(score);
  },

  /**
   * Get score color based on value
   */
  getScoreColor: (score) => {
    if (score >= 800) return 'text-green-500';
    if (score >= 600) return 'text-yellow-500';
    if (score >= 400) return 'text-orange-500';
    return 'text-red-500';
  },

  /**
   * Get score grade
   */
  getScoreGrade: (score) => {
    if (score >= 900) return 'A+';
    if (score >= 800) return 'A';
    if (score >= 700) return 'B+';
    if (score >= 600) return 'B';
    if (score >= 500) return 'C+';
    if (score >= 400) return 'C';
    return 'D';
  },

  /**
   * Get score description
   */
  getScoreDescription: (score) => {
    if (score >= 800) return 'Excellent! You are highly job-ready.';
    if (score >= 600) return 'Good! You have solid skills with room for improvement.';
    if (score >= 400) return 'Fair. Focus on improving your weak areas.';
    return 'Needs improvement. Dedicated learning required.';
  },

  /**
   * Calculate percentage
   */
  calculatePercentage: (score, maxScore = 1000) => {
    return ((score / maxScore) * 100).toFixed(1);
  }
};

export default {
  profile: profileAPI,
  assessment: assessmentAPI,
  utils: jobReadinessUtils
};


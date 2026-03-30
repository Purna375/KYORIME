"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import Link from "next/link";
import QuotesComponent from "@/components/Quotes";
import { useRouter } from "next/navigation";
// Convex imports removed - using REST API instead
import {
  IconBell,
  IconArrowRight,
  IconTrophy,
  IconBrain,
  IconCode,
  IconChartBar,
  IconFileText,
  IconFileDescription,
  IconChevronRight,
  IconUserCircle,
  IconX,
  IconBook2,
  IconMicrophone,
  IconArrowUp,
  IconFlame,
  IconSparkles,
  IconLoader2,
} from "@tabler/icons-react";

import { createPortal } from "react-dom";
import dailyTaskAPI from "@/lib/dailyTaskAPI";
import codingPracticeAPI from "@/lib/codingPracticeAPI";
import aiLearningAPI from "@/lib/aiLearningAPI";
import jobReadinessAPI from "@/lib/jobReadinessAPI";
import leaderboardAPI from "@/lib/leaderboardAPI";
import useApi from "@/utils/api";

function Dashboard() {
  const router = useRouter();
  const api = useApi(); // Get API wrapper
  const { realQuizApi } = api || {};
  const dataLoadedRef = React.useRef(false);

  // State management
  const [dataLoading, setDataLoading] = useState(true);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [showFullGlobalRankings, setShowFullGlobalRankings] = useState(false);
  const [showFullCollegeRankings, setShowFullCollegeRankings] = useState(false);
  const [selectedSkillMetric, setSelectedSkillMetric] = useState("all");

  // History & Trends State
  const [historyData, setHistoryData] = useState([]);
  const [selectedMonthDate, setSelectedMonthDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  });

  // Job Readiness Score State
  const [actualJobReadinessScore, setActualJobReadinessScore] = useState(null);
  const [allScores, setAllScores] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [scoreLoading, setScoreLoading] = useState(true);
  const [leaderboardScope, setLeaderboardScope] = useState("global"); // 'global' or 'college'
  const [leaderboardType, setLeaderboardType] = useState("students"); // 'students' or 'entities' (colleges/departments)
  const [previousScore, setPreviousScore] = useState(700); // Baseline for comparison

  // Real-time Data States
  const [skillProgress, setSkillProgress] = useState([]);
  const [learningPaths, setLearningPaths] = useState([]);
  const [dailyTasks, setDailyTasks] = useState([]);
  const [dailyTaskMessage, setDailyTaskMessage] = useState("");
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isTaskGenerating, setIsTaskGenerating] = useState(false);
  const [realLeaderboardData, setRealLeaderboardData] = useState(null);
  const [realCollegesData, setRealCollegesData] = useState(null);
  const [myCollegeStudentsData, setMyCollegeStudentsData] = useState(null);
  const [myCollegeDepartmentsData, setMyCollegeDepartmentsData] = useState(null);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [myLeaderboardRank, setMyLeaderboardRank] = useState(null);

  // AI Task Generation (Real)
  const handleGenerateTasks = async () => {
    setIsTaskGenerating(true);
    setDailyTasks([]); // Clear existing to show regeneration
    setDailyTaskMessage("");

    try {
      const res = await dailyTaskAPI.generateTasks();
      if (res.success) {
        const tasks = Array.isArray(res.tasks) ? res.tasks : [];
        setDailyTasks(tasks);
        setDailyTaskMessage(res.message || (tasks.length === 0 ? "No tasks available right now. Please try again shortly." : ""));
      }
    } catch (e) {
      console.error("Failed to generate", e);
      setDailyTaskMessage("Failed to generate tasks. Please try again.");
    } finally {
      setIsTaskGenerating(false);
    }
  };


  // Mock data for blurred background (Locked State)
  const lockedSkillProgressMock = [
    { week: "1", coding: 0, aptitude: 0, interview: 0 },
    { week: "5", coding: 0, aptitude: 0, interview: 0 },
    { week: "10", coding: 0, aptitude: 0, interview: 0 },
    { week: "15", coding: 0, aptitude: 0, interview: 0 },
    { week: "20", coding: 0, aptitude: 0, interview: 0 },
    { week: "25", coding: 0, aptitude: 0, interview: 0 },
  ];

  // Get user from Supabase Auth
  const { user, loading } = useAuth();

  // Helper to determine if user is new (< 30 days)
  const isNewUser = user?.created_at
    ? (new Date().getTime() - new Date(user.created_at).getTime()) < (30 * 24 * 60 * 60 * 1000)
    : false;

  // Get role name from score data or fallback
  const userRoleName = actualJobReadinessScore?.job_roles?.role_name || "Development";

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Interview Feedback Ready",
      message:
        "Your feedback for Software Engineer interview is ready to view.",
      time: "15 min ago",
      read: false,
    }
  ]);

  const pulseValue = useMotionValue(0);
  const pulseOpacity = useTransform(pulseValue, [0, 1], [0.4, 0.8]);
  const pulseScale = useTransform(pulseValue, [0, 0.5, 1], [1, 1.05, 1]);

  // Fetch all real-time data
  const fetchDashboardData = React.useCallback(async () => {
    if (!user || dataLoadedRef.current) return;

    try {
      const token = localStorage.getItem('backend_token');
      if (!token) return;

      dataLoadedRef.current = true;
      setDataLoading(true);

      // 1. Fetch Job Readiness Score & History
      const scorePromise = jobReadinessAPI.assessment.getScore().catch(err => {
        console.error('Score fetch error:', err);
        return { success: false, data: { scores: [] } };
      });
      const historyPromise = jobReadinessAPI.assessment.getHistory().catch(err => {
        console.error('History fetch error:', err);
        return { success: false, data: { assessments: [] } };
      });

      // 2. Fetch Learning Paths (Enrolled)
      const learningPromise = aiLearningAPI.getEnrolledCourses().catch(err => {
        console.error('Learning fetch error:', err);
        return { success: false, data: [] };
      });

      // 3. Fetch Coding Progress (for skills)
      const codingProgressPromise = codingPracticeAPI.getProgress().catch(err => {
        console.error('Coding progress fetch error:', err);
        return { success: false, data: { progress: null } };
      });

      // 4. Fetch Quiz Attempts (New)
      const quizPromise = realQuizApi.getUserAttempts(user.id).catch(err => {
        console.error('Quiz fetch error:', err);
        return { success: false, attempts: [] };
      });

      // 5. Fetch Mock Interviews (New)
      const interviewPromise = fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/interviews`, {
        headers: { 'Authorization': `Bearer ${token}` }
      }).then(res => res.json()).catch(() => ({ success: false, data: [] }));

      // 6. Fetch Available Roles (for Add Role modal)
      const rolesRes = await jobReadinessAPI.profile.getJobRoles();
      if (rolesRes.success) {
        setAvailableRoles(rolesRes.data);
      }

      // 7. Fetch Leaderboard Data
      setLeaderboardLoading(true);
      const leaderboardPromise = leaderboardAPI.getStudents(10).catch(err => {
        console.error('Leaderboard fetch error:', err);
        return { success: false, leaderboard: [] };
      });
      const collegesPromise = leaderboardAPI.getColleges(10).catch(err => {
        console.error('Colleges fetch error:', err);
        return { success: false, leaderboard: [] };
      });
      const myCollegeStudentsPromise = leaderboardAPI.getMyCollegeStudents(10).catch(err => {
        console.error('My college students fetch error:', err);
        return { success: false, leaderboard: [] };
      });
      const myCollegeDepartmentsPromise = leaderboardAPI.getMyCollegeDepartments(10).catch(err => {
        console.error('My college departments fetch error:', err);
        return { success: false, leaderboard: [] };
      });
      const myRankPromise = leaderboardAPI.getMyRank().catch(err => {
        console.error('My rank fetch error:', err);
        return { success: false, rank: null };
      });


      const [scoreRes, historyRes, learningRes, codingRes, quizRes, interviewRes, leaderboardRes, collegesRes, myCollegeStudentsRes, myCollegeDepartmentsRes, myRankRes] = await Promise.all([
        scorePromise,
        historyPromise,
        learningPromise,
        codingProgressPromise,
        quizPromise,
        interviewPromise,
        leaderboardPromise,
        collegesPromise,
        myCollegeStudentsPromise,
        myCollegeDepartmentsPromise,
        myRankPromise
      ]);

      // --- Aggregation Logic ---

      // 1. Gather Data Sources
      let assessmentScores = null;
      if (scoreRes.success && scoreRes.data.scores?.length > 0) {
        setAllScores(scoreRes.data.scores);
        const primary = scoreRes.data.scores.find(s => s.is_primary) || scoreRes.data.scores[0];
        setSelectedRoleId(primary.role_id);
        // Assessment scores are typically 0-100 normalized in the frontend display logic (div by 10)
        // But here let's keep them raw 0-100 or 0-1000 and normalize later.
        // Looking at usage: actualJobReadinessScore.coding_score is used.
        assessmentScores = primary;
      }

      const codingProgressScore = codingRes.success ? (codingRes.data?.progress?.average_score || 0) : 0;

      let quizHistory = [];
      if (quizRes.success && Array.isArray(quizRes.attempts)) {
        quizHistory = quizRes.attempts;
      }

      let mockInterviews = [];
      if (interviewRes.success && Array.isArray(interviewRes.data)) {
        mockInterviews = interviewRes.data;
      }

      // Helper to categorize quiz topics
      const getQuizCategory = (topic) => {
        if (!topic) return 'aptitude';
        const t = topic.toLowerCase();
        if (t.includes('code') || t.includes('html') || t.includes('css') || t.includes('script') || t.includes('program') || t.includes('sql') || t.includes('developer') || t.includes('react') || t.includes('node') || t.includes('python') || t.includes('java')) return 'coding';
        if (t.includes('recruit') || t.includes('interview') || t.includes('behavior') || t.includes('hr') || t.includes('communicat')) return 'interview';
        return 'aptitude';
      };

      // Calculate Quiz Averages per Category
      const quizScores = { coding: [], aptitude: [], interview: [] };
      quizHistory.forEach(q => {
        const cat = getQuizCategory(q.quizzes?.topic || q.quizzes?.title);
        quizScores[cat].push(parseFloat(q.percentage) || 0);
      });

      const getAvg = (arr) => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

      // Calculate Mock Interview Average
      const interviewScoresList = mockInterviews.map(i => i.score || 0).filter(s => s > 0);
      const avgMockInterviewScore = getAvg(interviewScoresList);

      // --- Compute Final Category Scores (All normalized to 0-100 scale then mapped to 0-1000 if needed) ---
      // Backend seems to use 0-1000 for storage, frontend divides by 10 for display (0-100).
      // So we will produce values on 0-1000 scale to match `actualJobReadinessScore` format.

      // CODING
      const codingSources = [];
      if (assessmentScores) codingSources.push((assessmentScores.coding_score || 0) / 10); // assessment is 0-1000? -> 0-100
      if (codingProgressScore > 0) codingSources.push(codingProgressScore); // 0-100
      if (quizScores.coding.length > 0) codingSources.push(getAvg(quizScores.coding)); // 0-100

      const finalCodingScore100 = getAvg(codingSources);

      // APTITUDE
      const aptitudeSources = [];
      if (assessmentScores) aptitudeSources.push((assessmentScores.aptitude_score || 0) / 10);
      if (quizScores.aptitude.length > 0) aptitudeSources.push(getAvg(quizScores.aptitude));

      const finalAptitudeScore100 = getAvg(aptitudeSources);

      // INTERVIEW
      const interviewSources = [];
      if (assessmentScores) interviewSources.push((assessmentScores.interview_score || 0) / 10);
      if (avgMockInterviewScore > 0) interviewSources.push(avgMockInterviewScore);
      if (quizScores.interview.length > 0) interviewSources.push(getAvg(quizScores.interview));

      const finalInterviewScore100 = getAvg(interviewSources);

      // OVERALL (Weighted: Coding 40%, Aptitude 30%, Interview 30%)
      const overallScore100 = (finalCodingScore100 * 0.4) + (finalAptitudeScore100 * 0.3) + (finalInterviewScore100 * 0.3);

      // Create Aggregated Score Object
      const aggregatedScore = {
        ...assessmentScores,
        overall_score: overallScore100 * 10,   // Scale back to 0-1000
        coding_score: finalCodingScore100 * 10,
        aptitude_score: finalAptitudeScore100 * 10,
        interview_score: finalInterviewScore100 * 10,
        analysis_generated: true
      };

      if (codingSources.length > 0 || aptitudeSources.length > 0 || interviewSources.length > 0) {
        setActualJobReadinessScore(aggregatedScore);
      } else if (assessmentScores) {
        setActualJobReadinessScore(assessmentScores);
      }

      // Set Leaderboard Data
      if (leaderboardRes.success && Array.isArray(leaderboardRes.leaderboard)) {
        setRealLeaderboardData(leaderboardRes.leaderboard);

        // Find user's rank in leaderboard
        if (user) {
          const userEntry = leaderboardRes.leaderboard.find(entry => entry.user_id === user.id);
          if (userEntry) {
            setMyLeaderboardRank(userEntry.rank);
          }
        }
      } else {
        setRealLeaderboardData([]);
      }

      // Set Colleges Data
      if (collegesRes?.success && Array.isArray(collegesRes.leaderboard)) {
        setRealCollegesData(collegesRes.leaderboard);
      } else {
        setRealCollegesData([]);
      }

      // Set My College Students Data
      if (myCollegeStudentsRes?.success && Array.isArray(myCollegeStudentsRes.leaderboard)) {
        setMyCollegeStudentsData(myCollegeStudentsRes.leaderboard);
      } else {
        setMyCollegeStudentsData([]);
      }

      // Set My College Departments Data
      if (myCollegeDepartmentsRes?.success && Array.isArray(myCollegeDepartmentsRes.leaderboard)) {
        setMyCollegeDepartmentsData(myCollegeDepartmentsRes.leaderboard);
      } else {
        setMyCollegeDepartmentsData([]);
      }

      // Set user's rank from API
      if (myRankRes?.success && myRankRes.rank) {
        setMyLeaderboardRank(myRankRes.rank);
      }

      setLeaderboardLoading(false);

      // --- TRENDS LOGIC (Daily Aggregation) ---

      // 1. Prepare History Data
      let assessmentHistory = [];
      if (historyRes.success) {
        if (Array.isArray(historyRes.data)) {
          assessmentHistory = historyRes.data;
        } else if (Array.isArray(historyRes.data?.history)) {
          assessmentHistory = historyRes.data.history;
        } else if (Array.isArray(historyRes.data?.assessments)) {
          assessmentHistory = historyRes.data.assessments;
        }
      }
      assessmentHistory = assessmentHistory.filter(h => h.status === 'completed');

      // Normalize Assessments
      const normalizedAssessments = assessmentHistory.map(record => {
        let coding = record.coding_score;
        let aptitude = record.aptitude_score;
        let interview = record.interview_score;

        if (coding === undefined && record.basic_correct !== undefined) {
          const basicScore = ((record.basic_correct || 0) / 10) * 100;
          const intermediateScore = ((record.intermediate_correct || 0) / 10) * 100;
          const advancedScore = ((record.advanced_correct || 0) / 10) * 100;
          const overallScore = (basicScore * 0.3 + intermediateScore * 0.4 + advancedScore * 0.3) * 10;
          coding = overallScore * 0.85;
          aptitude = basicScore * 7.5;
          interview = intermediateScore * 7;
        }

        // Robust Date Parsing
        let dateObj = null;
        if (record.submitted_at || record.createdAt) {
          const parsed = new Date(record.submitted_at || record.createdAt);
          if (!isNaN(parsed.getTime())) dateObj = parsed;
        }

        if (!dateObj) return null; // Skip invalid dates

        return {
          date: dateObj,
          type: 'assessment',
          coding: (coding || 0) / 10, // Normalize to 0-100
          aptitude: (aptitude || 0) / 10, // Normalize to 0-100
          interview: (interview || 0) / 10 // Normalize to 0-100
        };
      }).filter(item => item !== null);

      // Normalize Quizzes
      const normalizedQuizzes = quizHistory.map(q => {
        const category = getQuizCategory(q.quizzes?.topic || q.quizzes?.title);
        const score = parseFloat(q.percentage) || 0;

        // Robust Date Parsing
        let dateObj = null;
        if (q.submitted_at || q.created_at) {
          const parsed = new Date(q.submitted_at || q.created_at);
          if (!isNaN(parsed.getTime())) dateObj = parsed;
        }

        if (!dateObj) return null; // Skip invalid dates

        return {
          date: dateObj,
          type: 'quiz',
          coding: category === 'coding' ? score : 0,
          aptitude: category === 'aptitude' ? score : 0,
          interview: category === 'interview' ? score : 0,
          isQuiz: true
        };
      }).filter(item => item !== null);

      // Normalize Mock Interviews
      const normalizedInterviews = mockInterviews.filter(i => i.status === 'completed' && i.score > 0).map(i => {
        // Robust Date Parsing
        let dateObj = null;
        if (i.completedAt || i.created_at || i.date) { // i.date might be pre-formatted string from API, prefer raw ISO if available
          const parsed = new Date(i.completedAt || i.created_at);
          if (!isNaN(parsed.getTime())) dateObj = parsed;
        }

        if (!dateObj) return null;

        return {
          date: dateObj,
          type: 'interview',
          coding: 0,
          aptitude: 0,
          interview: parseFloat(i.score) || 0 // Assuming 0-100 scale
        };
      }).filter(item => item !== null);

      // Sort history ascending first
      const sortedHistory = [...normalizedAssessments, ...normalizedQuizzes, ...normalizedInterviews].sort((a, b) => a.date - b.date);

      // 3. Store Full Normalized History
      setHistoryData(sortedHistory);

      // 4. Calculate Baseline Score (for "vs Last Week" specific logic)
      // We use the last 2 active days from the FULL history to determine trend direction, regardless of selected view
      const dailyActiveMap = new Map();
      sortedHistory.forEach(item => {
        const dKey = item.date.toLocaleDateString('en-US');
        if (!dailyActiveMap.has(dKey)) dailyActiveMap.set(dKey, []);
        dailyActiveMap.get(dKey).push(item);
      });

      // Convert map to sorted array of averages for baseline calc
      const activeDays = Array.from(dailyActiveMap.values()).map(items => {
        const avg = (key) => items.reduce((a, b) => a + (b[key] || 0), 0) / items.length;
        return {
          date: items[0].date,
          coding: Math.round(avg('coding') * 10), // 0-100 -> 0-1000 contribution
          aptitude: Math.round(avg('aptitude') * 10),
          interview: Math.round(avg('interview') * 10)
        };
      }).sort((a, b) => a.date - b.date);

      let baselineScore = 0;
      if (activeDays.length >= 2) {
        const prev = activeDays[activeDays.length - 2];
        baselineScore = Math.round(prev.coding * 0.4 + prev.aptitude * 0.3 + prev.interview * 0.3);
      } else if (activeDays.length === 1) {
        const current = activeDays[0];
        baselineScore = Math.round(current.coding * 0.4 + current.aptitude * 0.3 + current.interview * 0.3);
      }
      setPreviousScore(baselineScore);

      // Process Learning Paths (Top 2 highest progress)
      const learningData = Array.isArray(learningRes)
        ? learningRes
        : (Array.isArray(learningRes?.data) ? learningRes.data : []);

      if (learningData.length > 0) {
        const sorted = [...learningData]
          .sort((a, b) => (b.progress || 0) - (a.progress || 0))
          .slice(0, 2);
        setLearningPaths(sorted);
      }

      // Set Daily Tasks (Backend endpoint assumption or derived from gaps)
      // If there's no specific task endpoint, we generate some based on role
      // Fetch Real Daily Tasks
      try {
        const dtRes = await dailyTaskAPI.getTasks();
        if (dtRes.success && Array.isArray(dtRes.tasks) && dtRes.tasks.length > 0) {
          setDailyTasks(dtRes.tasks);
          setDailyTaskMessage("");
        } else {
          // Trigger generation if empty for the day
          const genRes = await dailyTaskAPI.generateTasks();
          if (genRes.success) {
            const tasks = Array.isArray(genRes.tasks) ? genRes.tasks : [];
            setDailyTasks(tasks);
            setDailyTaskMessage(genRes.message || (tasks.length === 0 ? "No tasks available right now. Please try again shortly." : ""));
          }
        }
      } catch (e) {
        console.error("Error fetching tasks", e);
        setDailyTaskMessage("Unable to load daily tasks right now.");
      }

      setIsDataLoaded(true);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setScoreLoading(false);
      setDataLoading(false);
    }
  }, [user, realQuizApi]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Generate Month Options - Memoized for performance
  const monthOptions = React.useMemo(() => {
    const options = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date();
      d.setDate(1);
      d.setHours(0, 0, 0, 0);
      d.setMonth(d.getMonth() - i);
      options.push(d);
    }
    return options;
  }, []);

  // New Effect: Generate Monthly Trends View
  useEffect(() => {
    if (!selectedMonthDate) return;

    const year = selectedMonthDate.getFullYear();
    const month = selectedMonthDate.getMonth();

    // Get number of days in the month
    const tempDate = new Date(year, month + 1, 0);
    const numDays = tempDate.getDate(); // e.g. 31

    const monthDays = [];
    for (let i = 1; i <= numDays; i++) {
      monthDays.push(new Date(year, month, i));
    }

    // Map history to these days
    const dailyTrends = monthDays.map(day => {
      // Find events for this day
      const dayEvents = historyData.filter(h =>
        h.date.getDate() === day.getDate() &&
        h.date.getMonth() === month &&
        h.date.getFullYear() === year
      );

      const avg = (key) => dayEvents.length ? dayEvents.reduce((a, b) => a + (b[key] || 0), 0) / dayEvents.length : 0;

      return {
        week: day.getDate().toString(), // Just the day number "1", "27"
        rawDate: day,
        hasData: dayEvents.length > 0,
        coding: Math.round(avg('coding')), // 0-100
        aptitude: Math.round(avg('aptitude')),
        interview: Math.round(avg('interview'))
      };
    });

    setSkillProgress(dailyTrends);
  }, [historyData, selectedMonthDate]);

  // Handle Role Change
  const handleRoleChange = (roleId) => {
    const selected = allScores.find(s => s.role_id === roleId);
    if (selected) {
      setActualJobReadinessScore(selected);
      setSelectedRoleId(roleId);
    }
  };

  // Add New Role
  const handleAddRole = async (roleId) => {
    try {
      const res = await jobReadinessAPI.profile.selectRole(roleId, false);
      if (res.success) {
        // Refresh scores
        const scoreRes = await jobReadinessAPI.assessment.getScore();
        if (scoreRes.success) {
          setAllScores(scoreRes.data.scores);
          // Don't necessarily switch to it, let user choose
        }
        setShowRoleModal(false);
      }
    } catch (error) {
      console.error('Error adding role:', error);
    }
  };

  // Real-time Data Object for UI
  const jobReadinessScore = actualJobReadinessScore ? {
    current: Math.round(actualJobReadinessScore.overall_score),
    max: 1000,
    change: previousScore > 0 ? (Math.round(actualJobReadinessScore.overall_score) - previousScore) : 0,
    lastWeek: previousScore,
    categories: [
      { name: "Coding", score: Math.round(actualJobReadinessScore.coding_score / 10), max: 100 },
      { name: "Aptitude", score: Math.round(actualJobReadinessScore.aptitude_score / 10), max: 100 },
      { name: "Interview", score: Math.round(actualJobReadinessScore.interview_score / 10), max: 100 },
    ],
  } : {
    current: 745,
    max: 1000,
    change: +12,
    lastWeek: 733,
    categories: [
      { name: "Coding", score: 85, max: 100 },
      { name: "Aptitude", score: 72, max: 100 },
      { name: "Interview", score: 68, max: 100 },
    ],
  };

  // Real-time Activity Aggregator
  const aggregatedActivity = [
    ...(skillProgress.length > 0 ? skillProgress.slice(0, 3).map((h, i) => ({
      id: `task-${i}`,
      action: `Assessment Completed: ${Math.round(h.coding + h.aptitude + h.interview)} Avg`,
      time: i === 0 ? "Recently" : `${i + 1} days ago`,
      icon: "brain",
      color: "purple"
    })) : []),
    ...(learningPaths.slice(0, 2).map((p, i) => ({
      id: `course-${i}`,
      action: `Progressed in ${p.title}`,
      time: "This week",
      icon: "code",
      color: "cyan"
    })))
  ];

  /*
   * LEADERBOARD DATA STRUCTURES
   * We have 4 permutations:
   * 1. Global + Students: Ranking of students worldwide.
   * 2. Global + Colleges: Ranking of colleges worldwide.
   * 3. My College + Students: Ranking of students in my college.
   * 4. My College + Departments: Ranking of departments in my college.
   */

  // 1. GLOBAL STUDENTS (Mock Data)
  const globalStudentsData = [
    { rank: 1, name: "Emily Chen", score: 965, avatar: "EC", university: "MIT" },
    { rank: 2, name: "Marcus Johnson", score: 948, avatar: "MJ", university: "Stanford" },
    { rank: 3, name: "Alex Taylor", score: 932, avatar: "AT", university: "Harvard" },
    { rank: 4, name: "Sarah Williams", score: 918, avatar: "SW", university: "Berkeley" },
    { rank: 5, name: "David Kim", score: 905, avatar: "DK", university: "CMU" },
    { rank: 6, name: "Jennifer Lee", score: 892, avatar: "JL", university: "Cornell" },
    { rank: 7, name: "Michael Brown", score: 878, avatar: "MB", university: "Yale" },
    { rank: 8, name: "Lisa Wang", score: 865, avatar: "LW", university: "Princeton" },
    { rank: 9, name: "Robert Garcia", score: 852, avatar: "RG", university: "Columbia" },
    { rank: 10, name: "Anna Martinez", score: 840, avatar: "AM", university: "Duke" },
  ];

  // 2. GLOBAL COLLEGES (Mock Data)
  const globalCollegesData = [
    { rank: 1, name: "IIT Madras", average_score: 890, student_count: 1200, avatar: "IM" },
    { rank: 2, name: "IIT Delhi", average_score: 885, student_count: 1150, avatar: "ID" },
    { rank: 3, name: "IIT Bombay", average_score: 882, student_count: 1180, avatar: "IB" },
    { rank: 4, name: "BITS Pilani", average_score: 875, student_count: 950, avatar: "BP" },
    { rank: 5, name: "NIT Trichy", average_score: 870, student_count: 1050, avatar: "NT" },
    { rank: 6, name: "IIIT Hyderabad", average_score: 865, student_count: 600, avatar: "IH" },
    { rank: 7, name: "Anna University", average_score: 855, student_count: 2000, avatar: "AU" },
    { rank: 8, name: "VIT Vellore", average_score: 840, student_count: 3500, avatar: "VV" },
    { rank: 9, name: "SRM University", average_score: 830, student_count: 4000, avatar: "SU" },
    { rank: 10, name: "Manipal", average_score: 825, student_count: 2800, avatar: "MU" },
  ];

  // 3. INTERNAL COLLEGE STUDENTS (My College Students)
  const internalCollegeStudentsData = [
    { rank: 1, name: "Priya Sharma", score: 945, department: "CSE", avatar: "PS" },
    { rank: 2, name: "Rahul Kumar", score: 932, department: "IT", avatar: "RK" },
    { rank: 3, name: "Ananya Reddy", score: 915, department: "ECE", avatar: "AR" },
    { rank: 4, name: "You", score: 745, department: "CSE", avatar: user?.firstName?.charAt(0) || "U", highlight: true },
    { rank: 5, name: "Vikram Singh", score: 890, department: "MECH", avatar: "VS" },
    { rank: 6, name: "Sneha Patel", score: 875, department: "CSE", avatar: "SP" },
    { rank: 7, name: "Arjun Verma", score: 860, department: "IT", avatar: "AV" },
    { rank: 8, name: "Kavya Iyer", score: 845, department: "EEE", avatar: "KI" },
    { rank: 9, name: "Aditya Joshi", score: 830, department: "CIVIL", avatar: "AJ" },
    { rank: 10, name: "Riya Desai", score: 815, department: "CSE", avatar: "RD" },
  ].sort((a, b) => b.score - a.score).map((item, index) => ({ ...item, rank: index + 1 }));

  // 4. INTERNAL COLLEGE DEPARTMENTS (My College Departments)
  const internalCollegeDepartmentsData = [
    { rank: 1, name: "Computer Science", average_score: 910, student_count: 450, avatar: "CS" },
    { rank: 2, name: "Information Tech", average_score: 895, student_count: 120, avatar: "IT" },
    { rank: 3, name: "Electronics", average_score: 880, student_count: 300, avatar: "EC" },
    { rank: 4, name: "Electrical", average_score: 860, student_count: 200, avatar: "EE" },
    { rank: 5, name: "Mechanical", average_score: 840, student_count: 350, avatar: "ME" },
  ];

  // Helper to get current display data
  const getLeaderboardData = () => {
    if (leaderboardScope === "global") {
      if (leaderboardType === "students") {
        // Show loading state or real data, never mock data
        if (leaderboardLoading || realLeaderboardData === null) {
          return []; // Return empty while loading
        }
        return realLeaderboardData;
      } else {
        // Colleges
        if (leaderboardLoading || realCollegesData === null) {
          return [];
        }
        return realCollegesData;
      }
    } else {
      // My College scope
      if (leaderboardType === "students") {
        if (leaderboardLoading || myCollegeStudentsData === null) {
          return [];
        }
        return myCollegeStudentsData;
      } else {
        // Departments
        if (leaderboardLoading || myCollegeDepartmentsData === null) {
          return [];
        }
        return myCollegeDepartmentsData;
      }
    }
  };

  // Helper to get "My" stats for the current view
  const getMyStats = () => {
    if (leaderboardScope === "global") {
      if (leaderboardType === "students") {
        // Use real user data from leaderboard
        if (realLeaderboardData && user) {
          const userEntry = realLeaderboardData.find(entry => entry.user_id === user.id);
          if (userEntry) {
            return {
              rank: userEntry.rank,
              name: "You",
              score: userEntry.score,
              avatar: user?.firstName?.charAt(0) || "U",
              university: userEntry.university
            };
          }
        }
        // Fallback to actual job readiness score if not in top 10
        const userScore = actualJobReadinessScore?.overall_score || 0;
        return {
          rank: myLeaderboardRank || "--",
          name: "You",
          score: Math.round(userScore),
          avatar: user?.firstName?.charAt(0) || "U",
          university: user?.university || "Unknown"
        };
      } else {
        // Colleges - find user's college in the list
        if (realCollegesData && user?.university) {
          const collegeEntry = realCollegesData.find(c => c.name === user.university);
          if (collegeEntry) {
            return {
              rank: collegeEntry.rank,
              name: user.university,
              average_score: collegeEntry.average_score,
              student_count: collegeEntry.student_count,
              avatar: collegeEntry.avatar,
              highlight: true
            };
          }
        }
        // Fallback
        return {
          rank: "--",
          name: user?.university || "Your College",
          average_score: Math.round(actualJobReadinessScore?.overall_score || 0),
          student_count: 1,
          avatar: user?.university?.substring(0, 2).toUpperCase() || "YC"
        };
      }
    } else {
      // My College scope
      if (leaderboardType === "students") {
        // Find user in my college students
        if (myCollegeStudentsData && user) {
          const userEntry = myCollegeStudentsData.find(s => s.highlight || s.user_id === user.id);
          if (userEntry) {
            return userEntry;
          }
        }
        // Fallback
        return {
          rank: "--",
          name: "You",
          score: Math.round(actualJobReadinessScore?.overall_score || 0),
          department: user?.department || "General",
          avatar: user?.firstName?.charAt(0) || "U"
        };
      } else {
        // Departments - find user's department
        if (myCollegeDepartmentsData && user?.department) {
          const deptEntry = myCollegeDepartmentsData.find(d => d.name === user.department);
          if (deptEntry) {
            return {
              rank: deptEntry.rank,
              name: user.department,
              average_score: deptEntry.average_score,
              student_count: deptEntry.student_count,
              avatar: deptEntry.avatar
            };
          }
        }
        // Fallback
        return {
          rank: "--",
          name: user?.department || "Your Department",
          average_score: Math.round(actualJobReadinessScore?.overall_score || 0),
          student_count: 1,
          avatar: user?.department?.substring(0, 2).toUpperCase() || "YD"
        };
      }
    }
  };

  const myStats = getMyStats();
  const showStickyRank = myStats.rank > 5; // Show sticky if rank is below visible fold (approx 5 items)

  const portfolioStatus = {
    completeness: 68,
    currentProject: "E-commerce Platform",
    projectStatus: "In Progress - 75%",
    pendingTasks: ["Add API Documentation", "Deploy to Production", "Write Unit Tests"],
    complexityScore: 7.5,
  };

  const resumeLinkedInStatus = {
    resumeScore: 78,
    linkedInScore: 62,
    resumeFeedback: ["Add quantifiable achievements", "Include more technical keywords"],
    linkedInFeedback: ["Complete all sections", "Add recommendations"],
  };

  const interviewPerformance = {
    lastScore: 72,
    strongAreas: ["Technical Knowledge", "Problem Solving"],
    weakAreas: ["Communication", "Behavioral Questions"],
    improvements: ["Practice STAR method", "Work on articulation"],
  };

  const competitionStats = {
    upcomingContests: [
      { name: "CodeSprint 2025", date: "Dec 15", participants: 1200 },
      { name: "Algo Masters", date: "Dec 22", participants: 850 },
    ],
    previousResults: [
      { name: "HackFest", rank: 23, total: 500, score: 450 },
      { name: "ByteBattle", rank: 45, total: 800, score: 380 },
    ],
    teamRank: 12,
    aiSuggestions: ["Focus on dynamic programming", "Practice time management"],
  };

  useEffect(() => {
    // Simulate loading delay
    const timer = setTimeout(() => {
      setDataLoading(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const pulseAnimation = () => {
      pulseValue.set(0);
      setTimeout(() => {
        pulseValue.set(1);
      }, 100);
    };

    const pulseInterval = setInterval(pulseAnimation, 3000);
    pulseAnimation(); // Run once immediately

    return () => clearInterval(pulseInterval);
  }, []);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  const headerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 50,
        damping: 20,
      },
    },
  };

  // Loading state (Audit Fix: Eliminated literal \n in JSX)
  if (dataLoading || loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-full bg-neutral-900">
        <div className="relative w-20 h-20 flex items-center justify-center">
          <motion.div
            className="absolute w-16 h-16 border-4 border-neutral-800 rounded-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          />
          <motion.div
            className="absolute w-16 h-16 border-4 border-transparent border-t-cyan-500 rounded-full"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              rotate: 360,
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "linear",
            }}
          />
          <motion.div
            className="flex items-center justify-center"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{
              scale: [0.5, 1, 0.5],
              opacity: [0.2, 1, 0.2],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <img src="/logo.png" alt="Loading..." className="w-10 h-10 object-contain" />
          </motion.div>
        </div>
        <motion.p
          className="mt-6 text-lg text-gray-300"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          Loading your dashboard...
        </motion.p>
      </div>
    );
  }
  // Calculate unread notifications
  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  // Mark all notifications as read
  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, read: true }))
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-900 to-neutral-950 pb-16">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden -z-10">
        <div className="absolute w-full h-full">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-cyan-500/5"
              style={{
                width: Math.random() * 300 + 100,
                height: Math.random() * 300 + 100,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                x: [0, Math.random() * 50 - 25],
                y: [0, Math.random() * 50 - 25],
                opacity: [0.1, 0.3, 0.1],
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                repeatType: "reverse",
              }}
            />
          ))}
        </div>
      </div>

      {/* Header Section */}
      <motion.div
        className="bg-gradient-to-r from-neutral-800/90 to-neutral-900/90 backdrop-blur-sm text-white p-6 shadow-2xl border-b border-cyan-500/30"
        variants={headerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center">
            <motion.div
              className="flex items-center"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <div className="relative mr-4">
                {user?.user_metadata?.avatar_url ? (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt={user.user_metadata?.full_name || user.email || "User"}
                    className="w-12 h-12 rounded-full border-2 border-cyan-400"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold">
                    {user?.email?.charAt(0).toUpperCase() || "U"}
                  </div>
                )}
                <motion.div
                  className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-neutral-800"
                  animate={{
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "loop",
                  }}
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Welcome, {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || "User"}
                </h1>
                <p className="text-gray-400">
                  Let's continue improving your skills today
                </p>
              </div>
            </motion.div>

            {/* Notification Bell */}
            <div className="relative">
              <motion.button
                className="p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 transition-colors relative"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setNotificationOpen(!notificationOpen)}
              >
                <IconBell className="w-6 h-6 text-cyan-400" />
                {unreadCount > 0 && (
                  <motion.div
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 15 }}
                  >
                    {unreadCount}
                  </motion.div>
                )}
              </motion.button>

              {/* Notification Dropdown */}
              {notificationOpen &&
                createPortal(
                  <motion.div
                    className="fixed top-24 right-20 w-80 bg-neutral-800 rounded-xl shadow-xl border border-neutral-700 z-[9999]"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    {/* Header */}
                    <div className="p-3 border-b border-neutral-700 flex justify-between items-center">
                      <h3 className="font-semibold text-white">
                        Notifications
                      </h3>
                      <div className="flex space-x-2">
                        <button
                          className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                          onClick={markAllAsRead}
                        >
                          Mark all as read
                        </button>
                        <button
                          className="text-gray-400 hover:text-white transition-colors"
                          onClick={() => setNotificationOpen(false)}
                        >
                          <IconX size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div
                      className="max-h-72 overflow-y-auto "
                      style={{ scrollbarWidth: "none" }}
                    >
                      {notifications.length > 0 ? (
                        notifications.map((notification) => (
                          <motion.div
                            key={notification.id}
                            className={`p-3 border-b border-neutral-700 hover:bg-neutral-700/30 cursor-pointer ${!notification.read ? "bg-neutral-700/20" : ""
                              }`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            whileHover={{ x: 3 }}
                          >
                            <style jsx>{`
                              div::-webkit-scrollbar {
                                display: none;
                              }
                            `}</style>
                            <div className="flex justify-between">
                              <h4 className="font-medium text-white">
                                {notification.title}
                              </h4>
                              <span className="text-xs text-gray-400">
                                {notification.time}
                              </span>
                            </div>
                            <p className="text-sm text-gray-300 mt-1">
                              {notification.message}
                            </p>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-cyan-500 rounded-full absolute top-4 left-2" />
                            )}
                          </motion.div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-gray-400">
                          No notifications
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="p-2 text-center">
                      <button className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
                        View all notifications
                      </button>
                    </div>
                  </motion.div>,
                  document.body
                )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Motivational Quote */}
        <motion.div
          className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg mb-8"
          variants={fadeIn}
          initial="hidden"
          animate="visible"
        >
          <div className="text-center">
            <QuotesComponent />
          </div>
        </motion.div>

        {/* Dashboard Grid */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Main Content - Column 1 & 2 */}
          <div className="lg:col-span-2 space-y-6">

            {/* 1. Motivational Content / Quick Actions Placeholder */}
            {/* The Job-Readiness widget has been removed as per Phase 1 Cleanup. */}
            {/* You can add a new overview widget here if needed. */}

            {/* 2. Skill Progress Summary */}
            {/* 2. Skill Progress Trends (As per Requested Image) */}
            <motion.div
              className="bg-neutral-900/40 backdrop-blur-md rounded-2xl p-6 border border-cyan-500/30 shadow-3xl"
              variants={itemVariants}
            >
              <div className="flex flex-col xl:flex-row xl:items-center justify-between mb-6 gap-4">
                {/* Title */}
                <h3 className="text-xl font-bold text-white flex items-center gap-3 whitespace-nowrap">
                  <IconChartBar className="w-6 h-6 text-purple-400" />
                  Skill Progress Trends
                </h3>

                {/* Controls */}
                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar max-w-full pb-2 xl:pb-0">
                  {/* Month Select */}
                  <div className="relative group shrink-0">
                    <select
                      value={selectedMonthDate.toISOString()}
                      onChange={(e) => setSelectedMonthDate(new Date(e.target.value))}
                      className="appearance-none bg-neutral-800 text-white text-xs font-bold px-4 py-2 rounded-xl border border-white/10 outline-none cursor-pointer hover:bg-neutral-700 transition-colors pr-8 focus:border-cyan-500/50"
                    >
                      {monthOptions.map(d => (
                        <option key={d.toISOString()} value={d.toISOString()}>
                          {d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </option>
                      ))}
                    </select>
                    <IconChevronRight className="w-3 h-3 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
                  </div>

                  {/* Divider */}
                  <div className="w-px h-6 bg-white/10 shrink-0 hidden sm:block"></div>

                  {/* Toggle */}
                  <div className="flex bg-neutral-800/60 rounded-xl p-1 shrink-0">
                    {['all', 'coding', 'aptitude', 'interview'].map((metric) => (
                      <button
                        key={metric}
                        onClick={() => setSelectedSkillMetric(metric)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] uppercase font-bold tracking-wider transition-all duration-300 ${selectedSkillMetric === metric
                          ? 'bg-cyan-500 text-white shadow-md'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                          }`}
                      >
                        {metric}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative w-full overflow-hidden">
                {/* 1. Empty State Overlay */}
                {historyData.length === 0 && (
                  <div className="absolute inset-0 z-20 backdrop-blur-[6px] bg-neutral-900/40 rounded-xl flex flex-col items-center justify-center p-6 text-center border border-white/5 shadow-2xl">
                    <div className="bg-cyan-500/20 p-3 rounded-2xl mb-4 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                      <IconChartBar className="w-8 h-8 text-cyan-400" />
                    </div>
                    <h4 className="text-white font-bold text-lg mb-2">Start Your Journey</h4>
                    <p className="text-gray-400 text-sm max-w-[280px] mb-6 leading-relaxed">
                      Complete your first assessment or quiz to generate meaningful skill trends.
                    </p>
                    <Link
                      href="/dashboard/quizes-comp"
                      className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl text-xs font-bold hover:shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all flex items-center gap-2"
                    >
                      Start First Activity
                      <IconArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}

                {/* 2. Scrollable Chart Area (Smooth Area Chart) */}
                <div className={`h-64 overflow-x-auto overflow-y-hidden pb-4 transition-all duration-700 ${historyData.length === 0 ? 'opacity-30' : 'opacity-100'} no-scrollbar relative`}>

                  {/* Inner container with calculated width */}
                  <div className="h-full relative min-w-[800px]" style={{ width: `${Math.max(800, (skillProgress.length || lockedSkillProgressMock.length) * 50)}px` }}>
                    {(() => {
                      const data = skillProgress.length > 0 ? skillProgress : lockedSkillProgressMock;
                      const width = Math.max(800, data.length * 50);
                      const height = 200; // Chart drawing height
                      const paddingX = 20;

                      // Helper to get coordinates
                      const getPoints = (key) => data.map((d, i) => {
                        const x = paddingX + (i * ((width - (paddingX * 2)) / (data.length - 1)));
                        const y = height - ((d[key] || 0) / 100) * height; // Invert Y
                        return { x, y, val: d[key], label: d.week };
                      });

                      const metrics = ['coding', 'aptitude', 'interview'];
                      const colors = { coding: '#3b82f6', aptitude: '#a855f7', interview: '#22d3ee' }; // blue-500, purple-500, cyan-400

                      return (
                        <svg width="100%" height="100%" viewBox={`0 0 ${width} 250`} className="overflow-visible">
                          <defs>
                            {metrics.map(m => (
                              <linearGradient key={`${m}-gradient`} id={`${m}-gradient`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={colors[m]} stopOpacity="0.5" />
                                <stop offset="100%" stopColor={colors[m]} stopOpacity="0" />
                              </linearGradient>
                            ))}
                          </defs>

                          {/* Grid Lines (Optional) */}
                          {[0, 50, 100].map(tick => {
                            const y = height - (tick / 100) * height;
                            return (
                              <g key={tick}>
                                <line x1={0} y1={y} x2={width} y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                                <text x={0} y={y - 5} fill="rgba(255,255,255,0.2)" fontSize="10">{tick}</text>
                              </g>
                            );
                          })}

                          {metrics.map(metric => {
                            if (selectedSkillMetric !== 'all' && selectedSkillMetric !== metric) return null;

                            const points = getPoints(metric);
                            if (points.length < 2) return null;

                            // Generate Path Command (Basic Line)
                            // For Area: Start bottom-left, go to first point, all points, last point, bottom-right, close.
                            const linePath = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ');
                            const areaPath = `${linePath} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

                            return (
                              <g key={metric}>
                                {/* Area Fill */}
                                <motion.path
                                  d={areaPath}
                                  fill={`url(#${metric}-gradient)`}
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ duration: 1 }}
                                />
                                {/* Stroke Line */}
                                <motion.path
                                  d={linePath}
                                  fill="none"
                                  stroke={colors[metric]}
                                  strokeWidth="3"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  initial={{ pathLength: 0 }}
                                  animate={{ pathLength: 1 }}
                                  transition={{ duration: 1.5, ease: "easeInOut" }}
                                />

                                {/* Data Points (on hover or always visible small dots) */}
                                {points.map((p, i) => (
                                  <g key={i} className="group/point">
                                    <circle cx={p.x} cy={p.y} r="3" fill={colors[metric]} className="opacity-0 group-hover/point:opacity-100 transition-opacity" />
                                    {/* Tooltip */}
                                    <foreignObject x={p.x - 20} y={p.y - 40} width="40" height="30" className="overflow-visible opacity-0 group-hover/point:opacity-100 transition-opacity pointer-events-none">
                                      <div className="bg-neutral-900 border border-white/10 text-white text-[10px] px-1.5 py-0.5 rounded text-center shadow-xl">
                                        {Math.round(p.val)}
                                      </div>
                                    </foreignObject>
                                  </g>
                                ))}
                              </g>
                            );
                          })}

                          {/* X-Axis Labels */}
                          {getPoints('coding').map((p, i) => (
                            <text key={i} x={p.x} y={height + 20} textAnchor="middle" fill="gray" fontSize="10" className="font-medium">
                              {p.label}
                            </text>
                          ))}
                        </svg>
                      );
                    })()}
                  </div>
                </div>

                {/* Legend */}
                <div className="mt-4 flex flex-wrap gap-6 justify-center border-t border-white/5 pt-4">
                  {[
                    { name: 'Coding', color: 'bg-blue-500' },
                    { name: 'Aptitude', color: 'bg-purple-500' },
                    { name: 'Interview', color: 'bg-cyan-400' },
                  ].map((legend) => (
                    <div key={legend.name} className="flex items-center gap-2 group cursor-pointer">
                      <div className={`w-2.5 h-2.5 rounded-sm ${legend.color}`} />
                      <span className="text-[10px] font-bold text-gray-400 group-hover:text-white transition-colors uppercase tracking-widest">{legend.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>



            {/* 5. Your Learning Paths (Redesigned as per Image) */}
            <motion.div
              className="bg-neutral-900/60 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl"
              variants={itemVariants}
            >
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <IconBook2 className="w-6 h-6 text-green-400" />
                Your Learning Paths
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {learningPaths.length > 0 ? learningPaths.map((path, index) => (
                  <motion.div
                    key={path.id}
                    className="bg-neutral-800/40 rounded-xl p-6 border border-white/5 hover:border-cyan-500/30 transition-all flex flex-col"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="text-white font-bold text-xl">{path.title}</h4>
                        <p className="text-gray-400 text-sm mt-1">
                          {path.completedModules || 0} of {path.totalModules || 10} modules completed
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-cyan-400">{path.progress || 0}%</div>
                        <div className="text-[10px] text-gray-500 uppercase font-black">Complete</div>
                      </div>
                    </div>

                    <div className="h-2 w-full bg-neutral-700/50 rounded-full overflow-hidden mb-6">
                      <motion.div
                        className="h-full bg-gradient-to-r from-green-400 to-cyan-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${path.progress}%` }}
                        transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                      />
                    </div>

                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <p className="text-gray-500 text-[10px] uppercase font-black mb-1">Next Step:</p>
                        <p className="text-white text-sm font-bold truncate max-w-[150px]">{path.nextStep}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-500 text-[10px] uppercase font-black mb-1">Est. Time:</p>
                        <p className="text-cyan-400 text-sm font-bold">{path.estimatedTime}</p>
                      </div>
                    </div>

                    <div className="mt-auto">
                      <Link
                        href={`/dashboard/learning/${path.id}/study`}
                        className="w-full py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 group shadow-lg shadow-cyan-900/20"
                      >
                        <IconFlame className="w-4 h-4 text-orange-400 group-hover:scale-125 transition-transform" />
                        Resume Learning
                        <IconChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </motion.div>
                )) : (
                  <div className="col-span-full py-12 flex flex-col items-center justify-center bg-neutral-800/20 border border-dashed border-white/5 rounded-3xl">
                    <div className="bg-green-500/10 p-4 rounded-3xl mb-4">
                      <IconBook2 className="w-8 h-8 text-green-400/60" />
                    </div>
                    <h4 className="text-white/80 font-bold">No courses enrolled</h4>
                    <p className="text-gray-500 text-sm mt-1 mb-6 text-center max-w-[250px]">
                      Start your journey by enrolling in a customized learning path.
                    </p>
                    <Link
                      href="/dashboard/learning"
                      className="px-6 py-2 bg-green-500/20 text-green-400 rounded-xl text-xs font-bold hover:bg-green-500/30 transition-all"
                    >
                      Browse All Courses
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>

            {/* 6. Recent Activity (Real-Time) */}
            <motion.div
              className="bg-neutral-900/60 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl"
              variants={itemVariants}
            >
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <IconChartBar className="w-6 h-6 text-blue-400" />
                Recent Activity
              </h3>

              <div className="space-y-4">
                {aggregatedActivity.length > 0 ? aggregatedActivity.map((activity, index) => {
                  const icons = {
                    code: <IconCode className="w-5 h-5" />,
                    trophy: <IconTrophy className="w-5 h-5" />,
                    file: <IconFileText className="w-5 h-5" />,
                    users: <IconUserCircle className="w-5 h-5" />,
                    brain: <IconBrain className="w-5 h-5" />
                  };
                  const colors = {
                    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
                    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
                    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
                    green: 'bg-green-500/10 text-green-400 border-green-500/20',
                    yellow: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                  };

                  return (
                    <motion.div
                      key={activity.id}
                      className="flex items-center gap-4 p-4 bg-neutral-800/20 rounded-xl border border-white/[0.03] hover:bg-neutral-800/40 transition-all group"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className={`p-2.5 rounded-xl border ${colors[activity.color]} shadow-inner`}>
                        {icons[activity.icon]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-bold text-sm truncate group-hover:text-cyan-400 transition-colors">
                          {activity.action}
                        </p>
                        <p className="text-gray-500 text-xs mt-1 flex items-center gap-1">
                          <span className="w-1 h-1 bg-gray-700 rounded-full" />
                          {activity.time}
                        </p>
                      </div>
                    </motion.div>
                  );
                }) : (
                  <div className="py-10 text-center">
                    <div className="bg-neutral-800/40 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5">
                      <IconFlame className="text-gray-600 w-6 h-6" />
                    </div>
                    <p className="text-gray-500 text-sm font-medium">No recent activity yet.</p>
                    <p className="text-gray-600 text-[10px] mt-1 italic uppercase tracking-widest">Your progress will appear here</p>
                  </div>
                )}
              </div>
            </motion.div>

          </div>

          {/* Sidebar - Column 3 */}
          <div className="lg:col-span-1 space-y-6">

            {/* Unified Leaderboard (hidden for now; kept for future implementation) */}
            {false && (<motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl border border-neutral-700 shadow-lg overflow-hidden"
              variants={itemVariants}
            >
              <div className="p-4 border-b border-neutral-700 bg-gradient-to-r from-cyan-500/10 to-blue-500/10">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-medium text-white flex items-center gap-2">
                    <IconTrophy className="w-5 h-5 text-yellow-400" />
                    Leaderboard
                    {/* TODO: Hook leaderboard to your chosen realtime/data source when enabling this widget. */}
                  </h3>
                </div>

                {/* ROW 1: SCOPE TOGGLE (Global vs Internal) */}
                <div className="flex bg-neutral-900/50 p-1 rounded-lg w-full mb-2">
                  <button
                    onClick={() => {
                      setLeaderboardScope("global");
                      setLeaderboardType("students"); // Reset to default sub-tab
                    }}
                    className={`flex-1 text-sm py-1.5 px-3 rounded-md transition-all ${leaderboardScope === "global"
                      ? "bg-cyan-500/20 text-cyan-400 shadow-sm"
                      : "text-gray-400 hover:text-white"
                      }`}
                  >
                    Global Ranking
                  </button>
                  <button
                    onClick={() => {
                      setLeaderboardScope("college");
                      setLeaderboardType("students"); // Reset to default sub-tab
                    }}
                    className={`flex-1 text-sm py-1.5 px-3 rounded-md transition-all ${leaderboardScope === "college"
                      ? "bg-purple-500/20 text-purple-400 shadow-sm"
                      : "text-gray-400 hover:text-white"
                      }`}
                  >
                    My College
                  </button>
                </div>

                {/* ROW 2: ENTITY TOGGLE (Students vs Groups) */}
                <div className="flex space-x-2 w-full px-1">
                  <button
                    onClick={() => setLeaderboardType("students")}
                    className={`flex-1 pb-2 text-xs font-medium border-b-2 transition-all ${leaderboardType === "students"
                      ? (leaderboardScope === "global" ? "border-cyan-500 text-white" : "border-purple-500 text-white")
                      : "border-transparent text-gray-500 hover:text-gray-300"
                      }`}
                  >
                    Students
                  </button>
                  <button
                    onClick={() => setLeaderboardType("entities")}
                    className={`flex-1 pb-2 text-xs font-medium border-b-2 transition-all ${leaderboardType === "entities"
                      ? (leaderboardScope === "global" ? "border-cyan-500 text-white" : "border-purple-500 text-white")
                      : "border-transparent text-gray-500 hover:text-gray-300"
                      }`}
                  >
                    {leaderboardScope === "global" ? "Colleges" : "Departments"}
                  </button>
                </div>

              </div>

              <div className="relative" style={{ height: "300px" }}>
                <div
                  className={`absolute inset-0 transition-all duration-300 overflow-y-auto no-scrollbar`}
                >
                  {getLeaderboardData().map((item, index) => (
                    <motion.div
                      key={`${leaderboardScope}-${leaderboardType}-${item.rank}`}
                      className={`flex items-center p-3 border-b border-neutral-700 last:border-0 hover:bg-neutral-700/30 ${item.highlight ? 'bg-purple-500/10 border-l-2 border-l-purple-500' : ''}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <div className="w-8 text-center font-bold text-gray-400">
                        {item.rank <= 3 ? (
                          <IconTrophy
                            className={`w-4 h-4 mx-auto ${item.rank === 1 ? "text-yellow-500" :
                              item.rank === 2 ? "text-gray-300" : "text-amber-700"
                              }`}
                          />
                        ) : item.rank}
                      </div>

                      <div className="flex-1 ml-3 overflow-hidden">
                        {leaderboardType === "students" ? (
                          // --- STUDENT VIEW (Both Global & Internal) ---
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {item.avatar}
                            </div>
                            <div className="min-w-0">
                              <p className="text-white font-medium truncate text-sm">
                                {item.name} {item.highlight && "(You)"}
                              </p>
                              <p className="text-xs text-gray-400 truncate flex items-center gap-1">
                                {leaderboardScope === "global" ? (
                                  <>
                                    <IconBook2 className="w-3 h-3" />
                                    {item.university}
                                  </>
                                ) : (
                                  <>
                                    {item.department} Dept
                                  </>
                                )}
                              </p>
                            </div>
                          </div>
                        ) : (
                          // --- ENTITY VIEW (Colleges OR Departments) ---
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {item.avatar}
                            </div>
                            <div className="min-w-0">
                              <p className="text-white font-medium truncate text-sm">{item.name}</p>
                              <p className="text-xs text-gray-400 truncate flex items-center gap-1">
                                <IconUserCircle className="w-3 h-3" />
                                {item.student_count} Students
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="text-right">
                        <span className={`font-bold text-sm ${leaderboardScope === "global" ? "text-cyan-400" : "text-purple-400"}`}>
                          {leaderboardType === "students" ? item.score : item.average_score}
                        </span>
                        {leaderboardType === "entities" && (
                          <div className="text-[10px] text-gray-500">Avg Score</div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  <div className="h-16" /> {/* Spacer for sticky footer scrolling */}
                </div>

                {/* STICKY USER RANKING - Pops up if user is not in top view */}
                {showStickyRank && (
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-neutral-900 via-neutral-900 to-neutral-900/90 border-t border-cyan-500/30 p-2 backdrop-blur-md"
                  >
                    <div className={`flex items-center p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20`}>
                      <div className="w-8 text-center font-bold text-cyan-400">
                        {myStats.rank}
                      </div>

                      <div className="flex-1 ml-3 overflow-hidden">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-cyan-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {myStats.avatar}
                          </div>
                          <div className="min-w-0">
                            <p className="text-white font-medium truncate text-sm">
                              {myStats.name} <span className="text-xs text-cyan-400 ml-1">(You)</span>
                            </p>
                            <p className="text-xs text-gray-400 truncate">
                              {leaderboardScope === "global" && leaderboardType === "entities" ? "Your College" :
                                leaderboardScope === "college" && leaderboardType === "entities" ? "Your Dept" : "Ranked"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-sm text-cyan-400">
                          {myStats.score || myStats.average_score}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>)}
            {/* AI Tasks (Redesigned) */}
            <motion.div
              className="bg-neutral-900/60 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl flex flex-col h-[500px]"
              variants={itemVariants}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <div className="bg-neutral-800 p-1.5 rounded-lg border border-white/10">
                    <IconSparkles className="w-4 h-4 text-purple-400" />
                  </div>
                  Daily AI Tasks
                </h3>

                <button
                  onClick={handleGenerateTasks}
                  disabled={isTaskGenerating}
                  className="flex items-center gap-2 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold rounded-lg border border-white/10 transition-all disabled:opacity-50"
                >
                  {isTaskGenerating ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      >
                        <IconLoader2 className="w-3.5 h-3.5" />
                      </motion.div>
                      Generating...
                    </>
                  ) : (
                    <>
                      Generate
                      <IconSparkles className="w-3.5 h-3.5 text-purple-400" />
                    </>
                  )}
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
                <AnimatePresence mode='wait'>
                  {dailyTasks.map((task, index) => {
                    const priority = String(task.priority || 'medium').toLowerCase();
                    const taskType = task.type || task.task_type || 'coding';
                    const priorityColors = {
                      high: 'bg-red-500 text-red-500',
                      medium: 'bg-yellow-500 text-yellow-500',
                      low: 'bg-blue-500 text-blue-500'
                    };
                    const borderColors = {
                      high: 'border-red-500',
                      medium: 'border-yellow-500',
                      low: 'border-blue-500'
                    };

                    // Updated Icon Mapping based on task type
                    const icons = {
                      coding: <IconCode className="w-5 h-5 text-blue-400" />,
                      aptitude: <IconBrain className="w-5 h-5 text-purple-400" />,
                      interview: <IconMicrophone className="w-5 h-5 text-cyan-400" />,
                      project: <IconChartBar className="w-5 h-5 text-yellow-400" />
                    };

                    // Fallback icon
                    const Icon = icons[taskType] || <IconCode className="w-5 h-5 text-gray-400" />;

                    return (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ delay: index * 0.05 }}
                        className={`group relative bg-neutral-800/40 hover:bg-neutral-800/60 transition-all rounded-xl p-0 border-l-4 ${borderColors[priority] || 'border-gray-500'} border-y border-r border-white/5 cursor-pointer shadow-lg hover:shadow-2xl overflow-hidden`}
                      >
                        <Link href={`/dashboard/activity/${task.id}`} className="block p-4 w-full h-full">
                          {/* Hover Gradient Effect */}
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.03] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

                          <div className="flex items-start gap-4 relative z-10">
                            <div className="p-3 bg-neutral-900 rounded-xl border border-white/5 shadow-inner">
                              {Icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start mb-1">
                                <h4 className="text-white font-bold text-sm truncate pr-2 group-hover:text-cyan-400 transition-colors">
                                  {task.title}
                                </h4>
                              </div>

                              <div className="flex flex-wrap gap-2 mt-2">
                                {task.difficulty && (
                                  <span className="text-[10px] text-gray-400 font-bold px-2 py-0.5 rounded bg-white/5 border border-white/5 uppercase tracking-wider">
                                    {task.difficulty}
                                  </span>
                                )}
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider bg-transparent ${priorityColors[priority]?.replace('bg-', 'text-') || 'text-gray-400'}`}>
                                  {task.priority || 'medium'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {dailyTasks.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                    <IconSparkles className="w-12 h-12 text-gray-600 mb-4" />
                    <p className="text-sm font-bold text-gray-400">{dailyTaskMessage || 'Click Generate to get your tasks'}</p>
                    {dailyTaskMessage.toLowerCase().includes('complete your profile') && (
                      <Link
                        href="/dashboard/profile"
                        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-xs font-bold text-cyan-300 transition hover:bg-cyan-500/20"
                      >
                        Complete Profile
                        <IconArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Quick Actions Card */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <h3 className="text-lg font-medium text-white mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <motion.button
                  className="w-full bg-neutral-800 hover:bg-neutral-700 text-white p-0 rounded-lg flex items-center justify-between overflow-hidden"
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link href="/dashboard/ai-interview" className="w-full p-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-cyan-500/20 p-2 rounded-lg mr-3">
                        <IconMicrophone className="w-5 h-5 text-cyan-400" />
                      </div>
                      <span>Start Mock Interview</span>
                    </div>
                    <IconArrowRight className="w-4 h-4 text-gray-400" />
                  </Link>
                </motion.button>

                <motion.button
                  className="w-full bg-neutral-800 hover:bg-neutral-700 text-white p-0 rounded-lg flex items-center justify-between overflow-hidden"
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link href="/dashboard/ai-tools/resume-builder" className="w-full p-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-blue-500/20 p-2 rounded-lg mr-3">
                        <IconFileText className="w-5 h-5 text-blue-400" />
                      </div>
                      <span>Create Resume</span>
                    </div>
                    <IconArrowRight className="w-4 h-4 text-gray-400" />
                  </Link>
                </motion.button>

                <motion.button
                  className="w-full bg-neutral-800 hover:bg-neutral-700 text-white p-0 rounded-lg flex items-center justify-between overflow-hidden"
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link href="/dashboard/coding-practice" className="w-full p-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-purple-500/20 p-2 rounded-lg mr-3">
                        <IconCode className="w-5 h-5 text-purple-400" />
                      </div>
                      <span>Practice Coding</span>
                    </div>
                    <IconArrowRight className="w-4 h-4 text-gray-400" />
                  </Link>
                </motion.button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Dashboard;



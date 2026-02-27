# AI Learning Center - 3-Tab System Implementation

## ✅ Completed

### Backend
1. ✅ Grok AI integration (llama-3.3-70b-versatile)
2. ✅ YouTube API integration
3. ✅ Course generation API (`/create-course`)
4. ✅ Content generation API (`/generate-content`)
5. ✅ User courses API (`/my-courses`)
6. ✅ Explore courses API (`/explore`)

### Frontend
1. ✅ CourseGeneratorModal with API integration
2. ✅ Course Layout view
3. ✅ ExploreCourseCard component (300x400px with creator info)
4. ✅ API client (`aiLearningAPI.js`)

## 🔧 Remaining Tasks

### 1. Fix Duplicate State (URGENT)
**File:** `frontend1/app/dashboard/learning/page.jsx`
**Line:** 315

Remove the duplicate `activeTab` state:
```javascript
// DELETE THIS LINE (around line 315):
const [activeTab, setActiveTab] = useState("challenges"); // challenges, history
```

### 2. Add Missing API Endpoint
**File:** `frontend1/lib/aiLearningAPI.js`

Add new method:
```javascript
async getEnrolledCourses() {
  const response = await apiClient.get('/ai-learning/library');
  return response;
}
```

### 3. Create Backend Endpoint for Library
**File:** `backend/src/controllers/aiLearningController.js`

Add new function:
```javascript
const getLibraryCourses = async (req, res) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    
    // Get enrolled courses with progress
    const { data: enrollments, error } = await supabaseAdmin
      .from('enrollments')
      .select(`
        *,
        courses (
          *,
          chapters (*),
          creator:user_id (
            id,
            full_name,
            email,
            avatar_url
          )
        )
      `)
      .eq('user_id', userId)
      .order('enrolled_at', { ascending: false });

    if (error) throw error;

    const formattedCourses = enrollments.map(enrollment => ({
      ...enrollment.courses,
      progress: enrollment.progress || 0,
      enrolledAt: enrollment.enrolled_at,
      creator: {
        id: enrollment.courses.creator?.id,
        name: enrollment.courses.creator?.full_name || 'Anonymous',
        avatar: enrollment.courses.creator?.avatar_url
      }
    }));

    res.json({ success: true, data: formattedCourses });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Add to exports
module.exports = {
  // ... existing exports
  getLibraryCourses
};
```

### 4. Add Route
**File:** `backend/src/routes/aiLearning.js`

```javascript
router.get('/library', authenticateToken, getLibraryCourses);
```

### 5. Update getUserCourses to Return Only Created Courses
**File:** `backend/src/controllers/aiLearningController.js`

Change `getUserCourses` to return courses created by the user (not enrolled):
```javascript
const getUserCourses = async (req, res) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    
    // Get courses CREATED by user
    const { data: courses, error } = await supabaseAdmin
      .from('courses')
      .select('*, chapters (*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

### 6. Create Library Card Component
**File:** `frontend1/components/Learning/LibraryCourseCard.jsx`

Similar to ExploreCourseCard but with:
- Progress bar (0-100%)
- "Start" button if progress === 0
- "Resume" button if progress > 0
- Same 300x400px dimensions

### 7. Update Learning Page Tabs UI
**File:** `frontend1/app/dashboard/learning/page.jsx`

Replace the 2-tab system with 3 tabs:
```jsx
<div className="flex gap-2">
  <button
    onClick={() => setActiveTab('explore')}
    className={`px-6 py-3 rounded-xl font-semibold transition-all ${
      activeTab === 'explore'
        ? 'bg-cyan-500 text-white'
        : 'bg-neutral-800 text-gray-400 hover:text-white'
    }`}
  >
    Explore
  </button>
  <button
    onClick={() => setActiveTab('your-courses')}
    className={`px-6 py-3 rounded-xl font-semibold transition-all ${
      activeTab === 'your-courses'
        ? 'bg-cyan-500 text-white'
        : 'bg-neutral-800 text-gray-400 hover:text-white'
    }`}
  >
    Your Courses
  </button>
  <button
    onClick={() => setActiveTab('library')}
    className={`px-6 py-3 rounded-xl font-semibold transition-all ${
      activeTab === 'library'
        ? 'bg-cyan-500 text-white'
        : 'bg-neutral-800 text-gray-400 hover:text-white'
    }`}
  >
    Library
  </button>
</div>
```

### 8. Update Course Display Logic
```jsx
const getCurrentCourses = () => {
  switch (activeTab) {
    case 'explore':
      return exploreCourses;
    case 'your-courses':
      return yourCourses;
    case 'library':
      return libraryCourses;
    default:
      return [];
  }
};

// In render:
{getCurrentCourses().map(course => {
  if (activeTab === 'explore') {
    return <ExploreCourseCard key={course.problem_id} course={course} onClick={() => handleCourseClick(course)} />;
  } else if (activeTab === 'library') {
    return <LibraryCourseCard key={course.problem_id} course={course} onClick={() => handleCourseClick(course)} />;
  } else {
    return <YourCourseCard key={course.problem_id} course={course} onEdit={() => handleEdit(course)} />;
  }
})}
```

## Summary

**3-Tab Structure:**
1. **Explore** - All published courses (any user) with ExploreCourseCard
2. **Your Courses** - User's created courses (editable) with edit option
3. **Library** - User's enrolled courses with progress tracking

Would you like me to proceed with implementing these changes step by step?

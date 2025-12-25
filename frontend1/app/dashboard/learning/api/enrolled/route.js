// app/dashboard/learning/api/enrolled/route.js
import { NextResponse } from 'next/server';

let mockEnrollments = [
  {
    id: '1',
    userId: 'user1',
    courseId: '1',
    enrolledAt: '2024-01-20T10:00:00Z',
    progress: 30,
    lastAccessedAt: '2024-01-25T14:30:00Z'
  }
];

const delay = (ms = 200) => new Promise(resolve => setTimeout(resolve, ms));

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    await delay();

    // Filter enrollments by userId
    const userEnrollments = userId 
      ? mockEnrollments.filter(e => e.userId === userId) 
      : mockEnrollments;

    // TODO: In production, join with courses table to get full course details
    // For now returning mock enrolled courses
    const enrolledCourses = userEnrollments.map(enrollment => ({
      id: enrollment.courseId,
      name: 'Full Stack Web Development',
      description: 'Learn modern web development',
      numberOfChapters: 10,
      includeVideo: true,
      difficultyLevel: 'intermediate',
      category: 'Web Development',
      progress: enrollment.progress,
      enrolledAt: enrollment.enrolledAt,
      lastAccessedAt: enrollment.lastAccessedAt,
      createdAt: '2024-01-15T10:00:00Z'
    }));

    return NextResponse.json({
      success: true,
      message: 'Enrolled courses retrieved successfully',
      data: enrolledCourses
    });
  } catch (error) {
    console.error('Error in GET /dashboard/learning/api/enrolled:', error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to fetch enrolled courses' 
    }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    await delay();

    const newEnrollment = {
      id: Date.now().toString(),
      userId: body.userId || 'guest',
      courseId: body.courseId,
      enrolledAt: new Date().toISOString(),
      progress: 0,
      lastAccessedAt: new Date().toISOString()
    };

    mockEnrollments.push(newEnrollment);

    return NextResponse.json({ 
      success: true, 
      message: 'Enrolled in course successfully', 
      data: newEnrollment 
    }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /dashboard/learning/api/enrolled:', error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to enroll in course' 
    }, { status: 500 });
  }
}

// app/dashboard/learning/api/route.js
import { NextResponse } from 'next/server';

let mockCourses = [
  {
    id: '1',
    userId: 'user1',
    name: 'Full Stack Web Development',
    description: 'Learn modern web development with React, Node.js, and databases',
    numberOfChapters: 10,
    includeVideo: true,
    difficultyLevel: 'intermediate',
    category: 'Web Development',
    status: 'draft', // draft, published
    chapters: [],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  }
];

const delay = (ms = 200) => new Promise(resolve => setTimeout(resolve, ms));

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    await delay();

    const userCourses = userId ? mockCourses.filter(c => c.userId === userId) : mockCourses;

    return NextResponse.json({
      success: true,
      message: 'Courses retrieved successfully',
      data: userCourses
    });
  } catch (error) {
    console.error('Error in GET /dashboard/learning/api:', error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to fetch courses' 
    }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    await delay();

    const newCourse = {
      id: Date.now().toString(),
      userId: body.userId || 'guest',
      name: body.name,
      description: body.description || '',
      numberOfChapters: body.numberOfChapters || 5,
      includeVideo: body.includeVideo !== undefined ? body.includeVideo : true,
      difficultyLevel: body.difficultyLevel || 'beginner',
      category: body.category || '',
      status: 'draft',
      chapters: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    mockCourses.push(newCourse);

    return NextResponse.json({ 
      success: true, 
      message: 'Course created successfully', 
      data: newCourse 
    }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /dashboard/learning/api:', error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to create course' 
    }, { status: 500 });
  }
}

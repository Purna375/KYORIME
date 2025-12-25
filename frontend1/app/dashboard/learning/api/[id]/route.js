// app/dashboard/learning/api/[id]/route.js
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
    status: 'draft',
    chapters: [],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  }
];

const delay = (ms = 200) => new Promise(resolve => setTimeout(resolve, ms));

export async function GET(request, { params }) {
  try {
    const { id } = params;
    await delay();

    const course = mockCourses.find(c => c.id === id);

    if (!course) {
      return NextResponse.json({ 
        success: false, 
        message: 'Course not found' 
      }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Course retrieved successfully', 
      data: course 
    });
  } catch (error) {
    console.error(`Error in GET /dashboard/learning/api/${params.id}:`, error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to fetch course' 
    }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    await delay();

    const index = mockCourses.findIndex(c => c.id === id);

    if (index === -1) {
      return NextResponse.json({ 
        success: false, 
        message: 'Course not found' 
      }, { status: 404 });
    }

    mockCourses[index] = { 
      ...mockCourses[index], 
      ...body, 
      updatedAt: new Date().toISOString() 
    };

    return NextResponse.json({ 
      success: true, 
      message: 'Course updated successfully', 
      data: mockCourses[index] 
    });
  } catch (error) {
    console.error(`Error in PUT /dashboard/learning/api/${params.id}:`, error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to update course' 
    }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    await delay();

    const index = mockCourses.findIndex(c => c.id === id);

    if (index === -1) {
      return NextResponse.json({ 
        success: false, 
        message: 'Course not found' 
      }, { status: 404 });
    }

    mockCourses.splice(index, 1);

    return NextResponse.json({ 
      success: true, 
      message: 'Course deleted successfully' 
    });
  } catch (error) {
    console.error(`Error in DELETE /dashboard/learning/api/${params.id}:`, error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || 'Failed to delete course' 
    }, { status: 500 });
  }
}

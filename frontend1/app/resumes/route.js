// app/api/resumes/route.js
import { NextResponse } from 'next/server';
// TODO: Implement Supabase auth for API routes
// import { auth } from '@/contexts/AuthContext/server';

// Mock data storage (same as in utils/api.js)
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

// Utility function to simulate API delay
const delay = (ms = 200) => new Promise(resolve => setTimeout(resolve, ms));

// GET handler for fetching all resumes
export async function GET(request) {
  try {
    const { userId } = auth();

    if (!userId) {
      return NextResponse.json({
        success: false,
        message: 'Unauthorized'
      }, { status: 401 });
    }

    // Simulate API delay
    await delay();

    return NextResponse.json({
      success: true,
      message: 'Resumes retrieved successfully',
      data: mockResumes
    });
  } catch (error) {
    console.error('Error in GET /api/resumes:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch resumes'
    }, { status: 500 });
  }
}

// POST handler for creating a new resume
export async function POST(request) {
  try {
    const { userId } = auth();

    if (!userId) {
      return NextResponse.json({
        success: false,
        message: 'Unauthorized'
      }, { status: 401 });
    }

    const body = await request.json();

    // Simulate API delay
    await delay();

    const newResume = {
      id: Date.now().toString(),
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    mockResumes.push(newResume);

    return NextResponse.json({
      success: true,
      message: 'Resume created successfully',
      data: newResume
    }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/resumes:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to create resume'
    }, { status: 500 });
  }
}

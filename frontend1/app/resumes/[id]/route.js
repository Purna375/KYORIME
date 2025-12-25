// app/api/resumes/[id]/route.js
import { NextResponse } from 'next/server';
// TODO: Implement Supabase auth for API routes
// import { auth } from '@clerk/nextjs/server';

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

// GET a single resume by ID
export async function GET(request, { params }) {
  try {
    const { userId } = auth();
    const { id } = params;

    if (!userId) {
      return NextResponse.json({
        success: false,
        message: 'Unauthorized'
      }, { status: 401 });
    }

    // Simulate API delay
    await delay();

    const resume = mockResumes.find(r => r.id === id);

    if (!resume) {
      return NextResponse.json({
        success: false,
        message: 'Resume not found'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Resume retrieved successfully',
      data: resume
    });
  } catch (error) {
    console.error(`Error in GET /api/resumes/${params.id}:`, error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch resume'
    }, { status: 500 });
  }
}

// PUT to update a resume
export async function PUT(request, { params }) {
  try {
    const { userId } = auth();
    const { id } = params;

    if (!userId) {
      return NextResponse.json({
        success: false,
        message: 'Unauthorized'
      }, { status: 401 });
    }

    const body = await request.json();

    // Simulate API delay
    await delay();

    const resumeIndex = mockResumes.findIndex(r => r.id === id);

    if (resumeIndex === -1) {
      return NextResponse.json({
        success: false,
        message: 'Resume not found'
      }, { status: 404 });
    }

    mockResumes[resumeIndex] = {
      ...mockResumes[resumeIndex],
      ...body,
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      message: 'Resume updated successfully',
      data: mockResumes[resumeIndex]
    });
  } catch (error) {
    console.error(`Error in PUT /api/resumes/${params.id}:`, error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to update resume'
    }, { status: 500 });
  }
}

// DELETE a resume
export async function DELETE(request, { params }) {
  try {
    const { userId } = auth();
    const { id } = params;

    if (!userId) {
      return NextResponse.json({
        success: false,
        message: 'Unauthorized'
      }, { status: 401 });
    }

    // Simulate API delay
    await delay();

    const resumeIndex = mockResumes.findIndex(r => r.id === id);

    if (resumeIndex === -1) {
      return NextResponse.json({
        success: false,
        message: 'Resume not found'
      }, { status: 404 });
    }

    mockResumes.splice(resumeIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    console.error(`Error in DELETE /api/resumes/${params.id}:`, error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to delete resume'
    }, { status: 500 });
  }
}
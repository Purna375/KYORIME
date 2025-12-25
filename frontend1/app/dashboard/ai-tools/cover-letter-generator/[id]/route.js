// app/dashboard/ai-tools/cover-letter-generator/[id]/route.js
import { NextResponse } from 'next/server';
// TODO: Implement server-side auth (e.g. from AuthContext)
// import { auth } from '@/contexts/AuthContext/server';

let mockCoverLetters = [
  {
    id: '1',
    companyName: 'Acme Corp',
    jobDescription: 'Frontend Engineer role focused on React and TypeScript',
    resumeId: '1',
    content: 'Dear hiring manager, ...',
    latexCode: '% LaTeX representation here',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z'
  }
];

const delay = (ms = 200) => new Promise(resolve => setTimeout(resolve, ms));

export async function GET(request, { params }) {
  try {
    // const { userId } = auth();
    const { id } = params;

    // if (!userId) {
    //   return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    // }

    await delay();

    const coverLetter = mockCoverLetters.find(c => c.id === id);

    if (!coverLetter) {
      return NextResponse.json({ success: false, message: 'Cover letter not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Cover letter retrieved successfully', data: coverLetter });
  } catch (error) {
    console.error(`Error in GET /api/cover-letter-generator/${params.id}:`, error);
    return NextResponse.json({ success: false, message: error.message || 'Failed to fetch cover letter' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    // const { userId } = auth();
    const { id } = params;

    // if (!userId) {
    //   return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    // }

    const body = await request.json();
    await delay();

    const index = mockCoverLetters.findIndex(c => c.id === id);

    if (index === -1) {
      return NextResponse.json({ success: false, message: 'Cover letter not found' }, { status: 404 });
    }

    mockCoverLetters[index] = { ...mockCoverLetters[index], ...body, updatedAt: new Date().toISOString() };

    return NextResponse.json({ success: true, message: 'Cover letter updated successfully', data: mockCoverLetters[index] });
  } catch (error) {
    console.error(`Error in PUT /api/cover-letter-generator/${params.id}:`, error);
    return NextResponse.json({ success: false, message: error.message || 'Failed to update cover letter' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    // const { userId } = auth();
    const { id } = params;

    // if (!userId) {
    //   return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    // }

    await delay();

    const index = mockCoverLetters.findIndex(c => c.id === id);

    if (index === -1) {
      return NextResponse.json({ success: false, message: 'Cover letter not found' }, { status: 404 });
    }

    mockCoverLetters.splice(index, 1);

    return NextResponse.json({ success: true, message: 'Cover letter deleted successfully' });
  } catch (error) {
    console.error(`Error in DELETE /api/cover-letter-generator/${params.id}:`, error);
    return NextResponse.json({ success: false, message: error.message || 'Failed to delete cover letter' }, { status: 500 });
  }
}

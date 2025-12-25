// app/dashboard/ai-tools/cover-letter-generator/route.js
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

export async function GET(request) {
  try {
    // const { userId } = auth();

    // if (!userId) {
    //   return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    // }

    await delay();

    return NextResponse.json({
      success: true,
      message: 'Cover letters retrieved successfully',
      data: mockCoverLetters
    });
  } catch (error) {
    console.error('Error in GET /api/cover-letter-generator:', error);
    return NextResponse.json({ success: false, message: error.message || 'Failed to fetch cover letters' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    // const { userId } = auth();

    // if (!userId) {
    //   return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    // }

    const body = await request.json();
    await delay();

    const newCoverLetter = {
      id: Date.now().toString(),
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    mockCoverLetters.push(newCoverLetter);

    return NextResponse.json({ success: true, message: 'Cover letter created successfully', data: newCoverLetter }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/cover-letter-generator:', error);
    return NextResponse.json({ success: false, message: error.message || 'Failed to create cover letter' }, { status: 500 });
  }
}

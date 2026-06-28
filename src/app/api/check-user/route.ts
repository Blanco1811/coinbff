import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    console.log('Checking for user with email:', email);

    const user = await prisma.user.findUnique({
      where: { email }
    });

    console.log('User found:', user ? 'YES' : 'NO');
    if (user) {
      console.log('User details:', {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      });
    }

    return NextResponse.json({
      userExists: !!user,
      userData: user ? {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      } : null
    });

  } catch (error) {
    console.error('Check user error:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
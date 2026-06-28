import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { randomBytes } from 'crypto';
import { sendPasswordResetEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    console.log('=== FORGOT PASSWORD API START ===');
    console.log('Environment:', process.env.NODE_ENV);
    console.log('Database URL exists:', !!process.env.DATABASE_URL);
    console.log('Resend API key exists:', !!process.env.RESEND_API_KEY);
    
    const body = await request.json();
    const { email } = body;
    console.log('Request email:', email);

    // Validate required field
    if (!email) {
      console.log('❌ No email provided');
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    console.log('🔍 Looking up user in database...');
    // Find the user by email
    const user = await prisma.user.findUnique({
      where: { email }
    });

    console.log('User found:', !!user);
    
    // If user doesn't exist, still return success to prevent email enumeration
    if (!user) {
      console.log('ℹ️ User not found, returning generic success message');
      return NextResponse.json({
        message: 'If an account with that email exists, you will receive a password reset link.'
      });
    }

    // Generate a secure random token
    const resetToken = randomBytes(32).toString('hex');
    const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour from now

    // Save the reset token to the database
    await prisma.user.update({
      where: { email },
      data: {
        resetToken,
        resetTokenExpires
      }
    });

    // Generate the reset URL
    const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    
    // Send the password reset email
    try {
      const userName = `${user.firstName} ${user.lastName}`.trim();
      console.log(`=== FORGOT PASSWORD DEBUG ===`);
      console.log(`User found: ${user.email}`);
      console.log(`User name: ${userName}`);
      console.log(`Reset URL: ${resetUrl}`);
      console.log(`About to send email...`);
      
      await sendPasswordResetEmail(email, resetUrl, userName);
      console.log(`✅ Password reset email sent successfully to ${email}`);
    } catch (emailError) {
      console.error('❌ Failed to send password reset email:');
      console.error('Error type:', emailError?.constructor?.name);
      console.error('Error message:', emailError instanceof Error ? emailError.message : 'Unknown error');
      console.error('Full error:', emailError);
      // Still return success to prevent email enumeration, but log the error
    }

    return NextResponse.json({
      message: 'If an account with that email exists, you will receive a password reset link.'
    });

  } catch (error) {
    console.error('=== FORGOT PASSWORD ERROR ===');
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
    console.error('Full error stack:', error);
    console.error('Environment vars check:');
    console.error('- DATABASE_URL:', process.env.DATABASE_URL ? 'SET' : 'NOT SET');
    console.error('- RESEND_API_KEY:', process.env.RESEND_API_KEY ? 'SET' : 'NOT SET');
    console.error('- NODE_ENV:', process.env.NODE_ENV);
    
    return NextResponse.json(
      { 
        error: 'An error occurred while processing your request',
        debug: process.env.NODE_ENV === 'development' ? {
          message: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : 'No stack trace'
        } : undefined
      },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('=== DEBUG ENV API START ===');
    
    // Check environment variables
    const envCheck = {
      NODE_ENV: process.env.NODE_ENV,
      DATABASE_URL: !!process.env.DATABASE_URL ? 'SET' : 'NOT SET',
      RESEND_API_KEY: !!process.env.RESEND_API_KEY ? 'SET' : 'NOT SET',
      NEXTAUTH_URL: !!process.env.NEXTAUTH_URL ? 'SET' : 'NOT SET',
      JWT_SECRET: !!process.env.JWT_SECRET ? 'SET' : 'NOT SET'
    };
    
    console.log('Environment variables:', envCheck);
    
    // Test database connection
    let dbTest = 'FAILED';
    try {
      await prisma.$connect();
      await prisma.user.count();
      dbTest = 'SUCCESS';
    } catch (dbError) {
      console.error('Database test error:', dbError);
      dbTest = `FAILED: ${dbError instanceof Error ? dbError.message : 'Unknown error'}`;
    }
    
    console.log('Database test:', dbTest);
    
    return NextResponse.json({
      message: 'Debug information',
      environment: envCheck,
      database: dbTest,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('=== DEBUG ENV ERROR ===');
    console.error('Error:', error);
    
    return NextResponse.json(
      { 
        error: 'Debug endpoint error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
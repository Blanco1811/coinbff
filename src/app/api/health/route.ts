import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('=== HEALTH CHECK START ===');
    
    const healthCheck = {
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      database: {
        url: process.env.DATABASE_URL ? 'SET' : 'NOT SET',
        connection: 'unknown'
      },
      resend: {
        apiKey: process.env.RESEND_API_KEY ? 'SET' : 'NOT SET'
      },
      jwt: {
        secret: process.env.JWT_SECRET ? 'SET' : 'NOT SET'
      }
    };

    // Test database connection
    try {
      await prisma.$queryRaw`SELECT 1`;
      healthCheck.database.connection = 'OK';
      console.log('✅ Database connection: OK');
    } catch (dbError) {
      healthCheck.database.connection = 'FAILED';
      console.error('❌ Database connection failed:', dbError);
    }

    console.log('Health check result:', healthCheck);

    return NextResponse.json(healthCheck);

  } catch (error) {
    console.error('Health check error:', error);
    return NextResponse.json(
      { 
        error: 'Health check failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
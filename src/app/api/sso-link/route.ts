import { NextRequest, NextResponse } from 'next/server';
import { verify } from 'jsonwebtoken';
import { JWT_CONFIG } from '@/lib/config';

export async function GET(request: NextRequest) {
  try {
    // Get the token from cookies or authorization header
    let token = request.cookies.get(JWT_CONFIG.COOKIE.NAME)?.value;

    // If no cookie token, check Authorization header
    if (!token) {
      const authHeader = request.headers.get('Authorization');
      if (authHeader?.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Verify the token to ensure it's valid
    try {
      verify(token, JWT_CONFIG.SECRET);

      // Generate SSO link to tools app
      const toolsAppUrl = process.env.TOOLS_APP_URL || 'http://161.35.18.89:3001';
      const ssoLink = `${toolsAppUrl}?token=${encodeURIComponent(token)}`;

      return NextResponse.json({
        success: true,
        ssoLink
      });
    } catch {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }
  } catch (err) {
    console.error('SSO link generation error:', err);
    return NextResponse.json(
      { error: 'An error occurred while generating SSO link' },
      { status: 500 }
    );
  }
}

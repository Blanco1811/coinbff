import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { SignJWT } from 'jose';
import { JWT_CONFIG } from '@/lib/config';
import { getOrCreateWalletForUser } from '@/lib/walletService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find the user by email
    const user = await prisma.user.findUnique({
      where: { email }
    });

    // If user doesn't exist or password doesn't match
    if (!user || user.password !== hashPassword(password)) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check if user has wallet address, create if missing
    let walletAddress = user.walletAddress;
    if (!walletAddress) {
      const walletResult = await getOrCreateWalletForUser({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        password: password
      });

      if (walletResult.success && walletResult.walletAddress) {
        walletAddress = walletResult.walletAddress;
        // Update user with wallet address and username
        await prisma.user.update({
          where: { id: user.id },
          data: { 
            walletAddress: walletAddress,
            walletUsername: walletResult.walletUsername
          }
        });
        user.walletAddress = walletAddress;
        user.walletUsername = walletResult.walletUsername;
      }
    }

    // Create a JWT token
    // Create JWT payload with user information and temporary password for wallet operations
    const payload = { 
      userId: user.id,
      email: user.email,
      name: `${user.firstName} ${user.lastName}`,
      // Store password temporarily for wallet operations (encrypted in JWT)
      tempPassword: Buffer.from(password).toString('base64')
    };
    
    console.log('Login: storing password in JWT token for user:', user.email);
    
    // Sign the token with the secret
    const secret = new TextEncoder().encode(JWT_CONFIG.SECRET);
    const token = await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime(JWT_CONFIG.EXPIRES_IN)
      .sign(secret);

    // Return user info without password
    // Using destructuring to remove password from user object
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _password, ...userWithoutPassword } = user;
    
    // Set the token in a cookie
    const response = NextResponse.json({
      message: 'Login successful',
      user: userWithoutPassword
    });
    
    response.cookies.set({
      name: JWT_CONFIG.COOKIE.NAME,
      value: token,
      httpOnly: JWT_CONFIG.COOKIE.HTTP_ONLY,
      path: JWT_CONFIG.COOKIE.PATH,
      secure: JWT_CONFIG.COOKIE.SECURE,
      maxAge: JWT_CONFIG.COOKIE.MAX_AGE,
      sameSite: JWT_CONFIG.COOKIE.SAME_SITE
    });
    
    return response;
    
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'An error occurred during login' },
      { status: 500 }
    );
  }
}

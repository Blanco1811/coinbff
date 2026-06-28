import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { JWT_CONFIG } from '@/lib/config';

// Admin password for user management (should be in .env in production)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin-secret-2025';

// Helper function to verify admin access
const verifyAdminAccess = (request: NextRequest) => {
  const adminPassword = request.headers.get('X-Admin-Password');
  if (!adminPassword || adminPassword !== ADMIN_PASSWORD) {
    return false;
  }
  return true;
};

// Get all users
export async function GET(request: NextRequest) {
  try {
    // Verify admin access
    if (!verifyAdminAccess(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get all users from the database
    const users = await prisma.user.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        isFundation: true,
        phone: true,
        createdAt: true,
        updatedAt: true,
        // Exclude password for security
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log('API - Fetched users:', users);
    
    // Ensure we return an array, even if empty
    return NextResponse.json({ 
      users: Array.isArray(users) ? users : []
    });
  } catch (err) {
    console.error('Error fetching users:', err);
    return NextResponse.json(
      { error: 'An error occurred while fetching users' },
      { status: 500 }
    );
  }
}

// Update user foundation status
export async function PATCH(request: NextRequest) {
  try {
    // Verify admin access
    if (!verifyAdminAccess(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse request body
    const data = await request.json();
    const { userId, isFundation } = data;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    if (typeof isFundation !== 'boolean') {
      return NextResponse.json(
        { error: 'isFundation must be a boolean value' },
        { status: 400 }
      );
    }

    // Update the user in the database
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isFundation },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        isFundation: true,
        phone: true,
        createdAt: true,
        updatedAt: true,
        // Exclude password for security
      },
    });

    return NextResponse.json({ user: updatedUser });
  } catch (err) {
    console.error('Error updating user:', err);
    
    if ((err as any).code === 'P2025') {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'An error occurred while updating the user' },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const update = await prisma.update.findUnique({
      where: { id: resolvedParams.id }
    });
    
    if (!update) {
      return NextResponse.json({ error: 'Update not found' }, { status: 404 });
    }
    
    return NextResponse.json(update);
  } catch (error) {
    console.error('Error fetching update:', error);
    return NextResponse.json({ error: 'Failed to fetch update' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const adminPassword = request.headers.get('X-Admin-Password');
    
    if (!adminPassword || adminPassword !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { title, content, type, isActive, priority } = body;
    
    const update = await prisma.update.update({
      where: { id: resolvedParams.id },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(type && { type }),
        ...(isActive !== undefined && { isActive }),
        ...(priority !== undefined && { priority })
      }
    });
    
    return NextResponse.json(update);
  } catch (error) {
    console.error('Error updating update:', error);
    return NextResponse.json({ error: 'Failed to update update' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const adminPassword = request.headers.get('X-Admin-Password');
    
    if (!adminPassword || adminPassword !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    await prisma.update.delete({
      where: { id: resolvedParams.id }
    });
    
    return NextResponse.json({ message: 'Update deleted successfully' });
  } catch (error) {
    console.error('Error deleting update:', error);
    return NextResponse.json({ error: 'Failed to delete update' }, { status: 500 });
  }
}
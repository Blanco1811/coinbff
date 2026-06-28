import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    console.log('🔄 Promotion API called with ID:', resolvedParams.id);
    
    const adminPassword = request.headers.get('X-Admin-Password');
    
    // Check if request is from admin
    if (!adminPassword || adminPassword !== process.env.ADMIN_PASSWORD) {
      console.log('❌ Unauthorized access attempt');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { promotedToHome } = body;
    
    console.log('📝 Request body:', { promotedToHome });
    
    if (typeof promotedToHome !== 'boolean') {
      console.log('❌ Invalid promotedToHome value:', typeof promotedToHome, promotedToHome);
      return NextResponse.json({ error: 'promotedToHome must be a boolean value' }, { status: 400 });
    }
    
    console.log('🔍 Updating campaign with ID:', resolvedParams.id, 'promotedToHome:', promotedToHome);
    
    const campaign = await prisma.campaign.update({
      where: { id: resolvedParams.id },
      data: { promotedToHome },
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });
    
    console.log('✅ Campaign updated successfully:', campaign.id, 'promotedToHome:', campaign.promotedToHome);
    
    return NextResponse.json(campaign);
  } catch (error) {
    console.error('❌ Error updating campaign promotion status:');
    console.error('Error details:', error);
    console.error('Error code:', (error as any)?.code);
    console.error('Error message:', (error as any)?.message);
    console.error('Campaign ID:', resolvedParams.id);
    
    if ((error as any)?.code === 'P2025') {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }
    if ((error as any)?.code === 'P2002') {
      return NextResponse.json({ error: 'Database constraint violation' }, { status: 400 });
    }
    
    return NextResponse.json({ 
      error: 'Failed to update campaign promotion status',
      details: (error as any)?.message || 'Unknown error'
    }, { status: 500 });
  }
}
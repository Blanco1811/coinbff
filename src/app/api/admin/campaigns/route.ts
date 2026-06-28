import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const adminPassword = request.headers.get('X-Admin-Password');
    
    // Check if request is from admin
    if (!adminPassword || adminPassword !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    console.log('Fetching campaigns for admin...');
    
    const campaigns = await prisma.campaign.findMany({
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        },
        donations: {
          select: {
            amount: true
          }
        }
      },
      orderBy: [
        { promotedToHome: 'desc' },
        { createdAt: 'desc' }
      ]
    });
    
    console.log(`Found ${campaigns.length} campaigns`);
    
    // Calculate total raised for each campaign
    const campaignsWithTotals = campaigns.map(campaign => {
      const totalRaised = campaign.donations.reduce((sum, donation) => sum + donation.amount, 0);
      const progressPercentage = campaign.financialGoal > 0 ? (totalRaised / campaign.financialGoal) * 100 : 0;
      const { donations, ...campaignData } = campaign;
      
      return {
        ...campaignData,
        totalRaised,
        progressPercentage: Math.min(progressPercentage, 100),
        donationCount: donations.length
      };
    });
    
    return NextResponse.json(campaignsWithTotals);
  } catch (error) {
    console.error('Error fetching campaigns for admin:', error);
    return NextResponse.json({ error: 'Failed to fetch campaigns' }, { status: 500 });
  }
}
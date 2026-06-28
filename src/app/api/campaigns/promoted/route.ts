import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const promotedCampaigns = await prisma.campaign.findMany({
      where: { 
        promotedToHome: true,
        endDate: {
          gte: new Date() // Only show campaigns that haven't ended
        }
      },
      include: {
        creator: {
          select: {
            firstName: true,
            lastName: true
          }
        },
        donations: {
          where: {
            paymentStatus: 'completed'
          },
          select: {
            amount: true,
            isFake: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 6 // Limit to 6 promoted campaigns
    });
    
    // Calculate raised amount for each campaign
    const campaignsWithRaised = promotedCampaigns.map(campaign => {
      const totalRaised = campaign.donations.reduce((sum, donation) => sum + donation.amount, 0);
      const { donations, ...campaignData } = campaign;
      return {
        ...campaignData,
        totalRaised
      };
    });
    
    return NextResponse.json(campaignsWithRaised);
  } catch (error) {
    console.error('Error fetching promoted campaigns:', error);
    return NextResponse.json({ error: 'Failed to fetch promoted campaigns' }, { status: 500 });
  }
}
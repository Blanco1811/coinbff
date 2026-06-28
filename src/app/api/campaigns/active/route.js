import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const campaigns = await prisma.campaign.findMany({
      where: {
        endDate: {
          gte: new Date()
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
            amount: true
          }
        },
        charityInfo: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    const campaignsWithRaised = campaigns.map(campaign => {
      const totalRaised = campaign.donations.reduce((sum, donation) => sum + donation.amount, 0);
      const { donations, ...campaignData } = campaign;
      return {
        ...campaignData,
        totalRaised
      };
    });

    return NextResponse.json(campaignsWithRaised);
  } catch (error) {
    console.error('Error fetching active campaigns:', error);
    return NextResponse.json(
      { error: 'Failed to fetch campaigns' },
      { status: 500 }
    );
  }
}
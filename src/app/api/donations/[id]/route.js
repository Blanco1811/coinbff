import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import { sendDonationCompletedEmailById } from '@/lib/donationNotification';

const prisma = new PrismaClient();

export async function GET(request, { params }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  if (!id) {
    return NextResponse.json({ message: 'Donation ID is required' }, { status: 400 });
  }

  try {
    const donation = await prisma.donation.findUnique({
      where: {
        id: id
      },
      include: {
        campaign: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!donation) {
      return NextResponse.json({ message: 'Donation not found' }, { status: 404 });
    }

    return NextResponse.json(donation);
  } catch (error) {
    console.error('Error fetching donation:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export async function PATCH(request, { params }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;
  const body = await request.json();

  if (!id) {
    return NextResponse.json({ message: 'Donation ID is required' }, { status: 400 });
  }

  try {
    const existingDonation = await prisma.donation.findUnique({
      where: {
        id: id
      },
      select: {
        id: true,
        paymentStatus: true
      }
    });

    if (!existingDonation) {
      return NextResponse.json({ message: 'Donation not found' }, { status: 404 });
    }

    const donation = await prisma.donation.update({
      where: {
        id: id
      },
      data: {
        ...body,
        updatedAt: new Date()
      }
    });

    const statusMovesToCompleted =
      body?.paymentStatus === 'completed' && existingDonation.paymentStatus !== 'completed';

    if (statusMovesToCompleted) {
      await sendDonationCompletedEmailById(donation.id);
    }

    return NextResponse.json(donation);
  } catch (error) {
    console.error('Error updating donation:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

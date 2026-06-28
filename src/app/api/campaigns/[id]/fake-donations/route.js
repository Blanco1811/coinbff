import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Get all fake donations for a campaign
export async function GET(request, { params }) {
  try {
    const resolvedParams = await params;
    const { id: campaignId } = resolvedParams;

    if (!campaignId) {
      return NextResponse.json({ message: 'Campaign ID is required' }, { status: 400 });
    }

    const fakeDonations = await prisma.donation.findMany({
      where: {
        campaignId,
        isFake: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({ donations: fakeDonations });
  } catch (error) {
    console.error('Error fetching fake donations:', error);
    return NextResponse.json(
      { message: 'Failed to fetch fake donations', error: error.message },
      { status: 500 }
    );
  }
}

// POST - Add a fake donation
export async function POST(request, { params }) {
  try {
    const resolvedParams = await params;
    const { id: campaignId } = resolvedParams;

    if (!campaignId) {
      return NextResponse.json({ message: 'Campaign ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const { donorName, amount, message, createdAt } = body;

    if (!donorName || !amount) {
      return NextResponse.json(
        { message: 'Donor name and amount are required' },
        { status: 400 }
      );
    }

    if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      return NextResponse.json(
        { message: 'Amount must be a positive number' },
        { status: 400 }
      );
    }

    // Create fake donation
    const donation = await prisma.donation.create({
      data: {
        campaignId,
        donorName,
        amount: parseFloat(amount),
        message: message || null,
        isFake: true,
        isAnonymous: false,
        paymentStatus: 'completed',
        paymentMethod: 'placeholder',
        createdAt: createdAt ? new Date(createdAt) : new Date()
      }
    });

    return NextResponse.json({
      message: 'Fake donation created successfully',
      donation
    });
  } catch (error) {
    console.error('Error creating fake donation:', error);
    return NextResponse.json(
      { message: 'Failed to create fake donation', error: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Remove a fake donation
export async function DELETE(request, { params }) {
  try {
    const resolvedParams = await params;
    const { id: campaignId } = resolvedParams;
    const { searchParams } = new URL(request.url);
    const donationId = searchParams.get('donationId');

    if (!campaignId) {
      return NextResponse.json({ message: 'Campaign ID is required' }, { status: 400 });
    }

    if (!donationId) {
      return NextResponse.json({ message: 'Donation ID is required' }, { status: 400 });
    }

    // Verify the donation is fake before deleting
    const donation = await prisma.donation.findUnique({
      where: { id: donationId }
    });

    if (!donation) {
      return NextResponse.json({ message: 'Donation not found' }, { status: 404 });
    }

    if (!donation.isFake) {
      return NextResponse.json(
        { message: 'Cannot delete real donations' },
        { status: 403 }
      );
    }

    if (donation.campaignId !== campaignId) {
      return NextResponse.json(
        { message: 'Donation does not belong to this campaign' },
        { status: 403 }
      );
    }

    await prisma.donation.delete({
      where: { id: donationId }
    });

    return NextResponse.json({ message: 'Fake donation deleted successfully' });
  } catch (error) {
    console.error('Error deleting fake donation:', error);
    return NextResponse.json(
      { message: 'Failed to delete fake donation', error: error.message },
      { status: 500 }
    );
  }
}

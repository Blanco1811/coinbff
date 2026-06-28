import { PrismaClient } from '@prisma/client';
import { sendDonationCompletedEmailById } from '@/lib/donationNotification';

const prisma = new PrismaClient();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const {
    campaignId,
    amount,
    donorName,
    donorEmail,
    message,
    isAnonymous,
    paymentStatus = 'pending'
  } = req.body;

  // Validate required fields
  if (!campaignId || !amount || amount <= 0) {
    return res.status(400).json({ message: 'Campaign ID and valid amount are required' });
  }

  // Validate donor info if not anonymous
  if (!isAnonymous && (!donorName || !donorEmail)) {
    return res.status(400).json({ message: 'Donor name and email are required for non-anonymous donations' });
  }

  try {
    // Verify campaign exists
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId }
    });

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    // Create the donation
    const donation = await prisma.donation.create({
      data: {
        campaignId,
        amount: parseFloat(amount),
        donorName: isAnonymous ? null : donorName,
        donorEmail: isAnonymous ? null : donorEmail,
        message: message || null,
        isAnonymous: Boolean(isAnonymous),
        paymentStatus,
        paymentMethod: 'external', // Since we're redirecting to external payment
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    if (paymentStatus === 'completed') {
      await sendDonationCompletedEmailById(donation.id);
    }

    return res.status(201).json({
      id: donation.id,
      message: 'Donation created successfully'
    });
  } catch (error) {
    console.error('Error creating donation:', error);
    return res.status(500).json({ 
      message: 'Internal server error', 
      error: error.message 
    });
  } finally {
    await prisma.$disconnect();
  }
}

import { PrismaClient } from '@prisma/client';
import { sendDonationCompletedEmailById } from '@/lib/donationNotification';

const prisma = new PrismaClient();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ message: 'Donation ID is required' });
  }

  try {
    // Find the donation first
    const donation = await prisma.donation.findUnique({
      where: { id },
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
      return res.status(404).json({ message: 'Donation not found' });
    }

    // Update donation status to completed
    const updatedDonation = await prisma.donation.update({
      where: { id },
      data: {
        paymentStatus: 'completed',
        updatedAt: new Date()
      }
    });

    if (donation.paymentStatus !== 'completed') {
      await sendDonationCompletedEmailById(updatedDonation.id);
    }

    return res.status(200).json({
      message: 'Donation marked as completed',
      donation: {
        id: updatedDonation.id,
        amount: updatedDonation.amount,
        campaignId: updatedDonation.campaignId,
        paymentStatus: updatedDonation.paymentStatus
      }
    });
  } catch (error) {
    console.error('Error completing donation:', error);
    return res.status(500).json({ 
      message: 'Internal server error', 
      error: error.message 
    });
  } finally {
    await prisma.$disconnect();
  }
}

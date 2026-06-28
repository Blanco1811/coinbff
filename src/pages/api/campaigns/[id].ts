import { NextApiRequest, NextApiResponse } from 'next';
import { jwtVerify } from 'jose';
import { JWT_CONFIG } from '@/lib/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const normalizeMosadID = (value: unknown): string | null => {
  if (typeof value === 'number') {
    return value.toString();
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    const digitsOnly = trimmed.replace(/[^0-9]/g, '');
    return digitsOnly || null;
  }
  return null;
};

const normalizeApiValid = (value: unknown): string | null => {
  if (typeof value === 'number') {
    return value.toString();
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed || null;
  }
  return null;
};

const parseFinancialGoal = (value: unknown): number | null => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const parseDateValue = (value: unknown): Date | null => {
  if (!value) {
    return null;
  }
  const date = new Date(value as string);
  return Number.isNaN(date.getTime()) ? null : date;
};

const normalizeImageGallery = (value: unknown): string | null | undefined => {
  if (value === undefined) {
    return undefined;
  }
  if (value === null) {
    return null;
  }
  if (Array.isArray(value)) {
    return value.length ? JSON.stringify(value) : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
  }
  return null;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Check for admin authentication first
  const adminPassword = req.headers['x-admin-password'];
  const isAdmin = adminPassword === process.env.ADMIN_PASSWORD;

  let userId: string | undefined;

  // If not admin, check for regular user authentication
  if (!isAdmin) {
    // Check authentication - get JWT from cookie
    const authToken = req.cookies[JWT_CONFIG.COOKIE.NAME];

    if (!authToken) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Verify JWT token
    try {
      const secret = new TextEncoder().encode(JWT_CONFIG.SECRET);
      const { payload: decoded } = await jwtVerify(authToken, secret) as { payload: { userId: string } };
      userId = decoded.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Invalid token' });
      }
    } catch (error) {
      console.warn('JWT verification failed for campaign detail request', error);
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  }

  // Get campaign ID from the URL
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid campaign ID' });
  }

  try {
    // Verify the campaign exists
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        charityInfo: true
      }
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    // If not admin, verify the campaign belongs to the user
    if (!isAdmin) {
      // Get user by ID
      const user = await prisma.user.findUnique({
        where: { id: userId! }
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (campaign.creatorId !== user.id) {
        return res.status(403).json({ error: 'You do not have permission to access this campaign' });
      }
    }

    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        // Calculate current amount for the campaign
        const donations = await prisma.donation.findMany({
          where: {
            campaignId: id,
            paymentStatus: 'completed'
          },
          select: {
            amount: true
          }
        });

        const currentAmount = donations.reduce((sum, donation) => sum + donation.amount, 0);

        // Determine campaign status
        let status = 'active';
        const now = new Date();
        
        if (new Date(campaign.startDate) > now) {
          status = 'upcoming';
        } else if (new Date(campaign.endDate) < now) {
          status = 'completed';
        } else if (campaign.autoCompleteOnGoal && currentAmount >= campaign.financialGoal) {
          status = 'completed';
        }

        return res.status(200).json({
          ...campaign,
          currentAmount,
          status
        });

      case 'PUT':
        // Update the campaign
        const mosadIDValue = normalizeMosadID(req.body.mosadID);
        const apiValidValue = normalizeApiValid(req.body.apiValid);
        const financialGoalValue = parseFinancialGoal(req.body.financialGoal);

        if (financialGoalValue === null) {
          return res.status(400).json({ error: 'Invalid financial goal amount' });
        }

        const startDateValue = parseDateValue(req.body.startDate);
        const endDateValue = parseDateValue(req.body.endDate);

        if (!startDateValue) {
          return res.status(400).json({ error: 'Invalid start date' });
        }

        if (!endDateValue) {
          return res.status(400).json({ error: 'Invalid end date' });
        }

        const imageGalleryValue = normalizeImageGallery(req.body.imageGallery);

        const updatedCampaign = await prisma.campaign.update({
          where: { id },
          data: {
            name: req.body.name,
            shortDescription: req.body.shortDescription,
            longDescription: req.body.longDescription,
            financialGoal: financialGoalValue,
            startDate: startDateValue,
            endDate: endDateValue,
            autoCompleteOnGoal: req.body.autoCompleteOnGoal || false,
            mainImage: req.body.mainImage,
            imageGallery: imageGalleryValue === undefined ? undefined : imageGalleryValue,
            videoUrl: req.body.videoUrl,
            colorPalette: req.body.colorPalette,
            interfaceDescription: req.body.interfaceDescription,
            paymentUrl: req.body.paymentUrl,
            mosadID: mosadIDValue,
            apiValid: apiValidValue,
            isRegisteredCharity: req.body.isRegisteredCharity || false,
            allowDonorMessages: req.body.allowDonorMessages !== false,
            allowAnonymousDonations: req.body.allowAnonymousDonations !== false,
            showDonationsPublicly: req.body.showDonationsPublicly !== false,
          }
        });

        // Update charity info if applicable
        if (req.body.isRegisteredCharity && req.body.charityName && req.body.charityNumber) {
          if (campaign.charityInfo) {
            // Update existing charity info
            await prisma.charityInfo.update({
              where: { campaignId: id },
              data: {
                charityName: req.body.charityName,
                charityNumber: req.body.charityNumber,
                managementApprovalDocument: req.body.managementApprovalDocument || campaign.charityInfo.managementApprovalDocument,
              }
            });
          } else {
            // Create new charity info
            await prisma.charityInfo.create({
              data: {
                campaignId: id,
                charityName: req.body.charityName,
                charityNumber: req.body.charityNumber,
                managementApprovalDocument: req.body.managementApprovalDocument || '',
              }
            });
          }
        } else if (!req.body.isRegisteredCharity && campaign.charityInfo) {
          // Remove charity info if the campaign is no longer a registered charity
          await prisma.charityInfo.delete({
            where: { campaignId: id }
          });
        }

        return res.status(200).json(updatedCampaign);

      case 'DELETE':
        // Delete the campaign and related charity info
        if (campaign.charityInfo) {
          await prisma.charityInfo.delete({
            where: { campaignId: id }
          });
        }

        // Delete all donations for this campaign
        await prisma.donation.deleteMany({
          where: { campaignId: id }
        });

        // Delete the campaign
        await prisma.campaign.delete({
          where: { id }
        });

        return res.status(200).json({ success: true });

      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return res.status(500).json({ error: 'Internal Server Error', details: errorMessage });
  } finally {
    await prisma.$disconnect();
  }
}

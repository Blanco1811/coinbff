import { NextApiRequest, NextApiResponse } from 'next';
import { jwtVerify } from 'jose';
import { JWT_CONFIG } from '@/lib/config';
import { prisma } from '@/lib/db';
import { createNewWalletForCampaign } from '@/lib/walletService';

// Define types for our data models
type Campaign = {
  id: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  financialGoal: number;
  startDate: Date;
  endDate: Date;
  autoCompleteOnGoal: boolean;
  mainImage: string;
  imageGallery: string[] | null;
  videoUrl: string;
  colorPalette: string;
  interfaceDescription: string;
  creatorId: string;
  isRegisteredCharity: boolean;
  allowDonorMessages: boolean;
  allowAnonymousDonations: boolean;
  showDonationsPublicly: boolean;
  paymentUrl: string | null;
  walletAddress: string | null;
  mosadID: string | null;
  apiValid: string | null;
  createdAt: Date;
  updatedAt: Date;
};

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
  // Check authentication - get JWT from cookie
  const authToken = req.cookies[JWT_CONFIG.COOKIE.NAME];
  
  if (!authToken) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Verify JWT token
  let userId, tempPassword;
  try {
    const secret = new TextEncoder().encode(JWT_CONFIG.SECRET);
    const { payload: decoded } = await jwtVerify(authToken, secret) as { payload: { userId: string, tempPassword?: string }};
    userId = decoded.userId;
    tempPassword = decoded.tempPassword;
    
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  } catch (error) {
    console.warn('JWT verification failed for campaign request', error);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  // Get user by ID
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  try {
    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        // Get all campaigns for the user
        const campaigns = await prisma.campaign.findMany({
          where: {
            creatorId: user.id
          },
          orderBy: {
            createdAt: 'desc'
          }
        });

        // Calculate current amount for each campaign
        const campaignsWithStats = await Promise.all(
          campaigns.map(async (campaign: Campaign) => {
            const donations = await prisma.donation.findMany({
              where: {
                campaignId: campaign.id,
                paymentStatus: 'completed'
              },
              select: {
                amount: true
              }
            });

            const currentAmount = donations.reduce((sum: number, donation: { amount: number }) => sum + donation.amount, 0);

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

            return {
              ...campaign,
              currentAmount,
              status
            };
          })
        );

        return res.status(200).json(campaignsWithStats);

      case 'POST':
        // Create a new wallet for this specific campaign using stored password
        let campaignWalletAddress = user.walletAddress; // Default to user's wallet
        const walletCreationDebug = { attempted: false, success: false, error: null };
        
        if (tempPassword) {
          try {
            walletCreationDebug.attempted = true;
            const plainPassword = Buffer.from(tempPassword, 'base64').toString('utf-8');
            console.log('Creating new wallet for campaign, user:', user.email);
            
            const walletResult = await createNewWalletForCampaign({
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              password: plainPassword
            });

            console.log('Wallet creation result:', walletResult);

            if (walletResult.success && walletResult.walletAddress) {
              campaignWalletAddress = walletResult.walletAddress;
              walletCreationDebug.success = true;
              console.log('New campaign wallet created:', campaignWalletAddress);
            } else {
              walletCreationDebug.error = walletResult.error;
              console.warn('Failed to create campaign wallet:', walletResult.error);
            }
          } catch (error) {
            walletCreationDebug.error = error.message;
            console.warn('Error creating campaign wallet:', error);
          }
        } else {
          console.log('No tempPassword in JWT token, using user wallet address');
        }

        // Create a new campaign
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

        const newCampaign = await prisma.campaign.create({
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
            walletAddress: campaignWalletAddress, // Use campaign-specific wallet address
            mosadID: mosadIDValue,
            apiValid: apiValidValue,
            creatorId: user.id,
            isRegisteredCharity: req.body.isRegisteredCharity || false,
            allowDonorMessages: req.body.allowDonorMessages !== false,
            allowAnonymousDonations: req.body.allowAnonymousDonations !== false,
            showDonationsPublicly: req.body.showDonationsPublicly !== false,
          }
        });

        // If it's a registered charity, also create charity info
        if (req.body.isRegisteredCharity && req.body.charityName && req.body.charityNumber) {
          await prisma.charityInfo.create({
            data: {
              campaignId: newCampaign.id,
              charityName: req.body.charityName,
              charityNumber: req.body.charityNumber,
              managementApprovalDocument: req.body.managementApprovalDocument || '',
            }
          });
        }

        return res.status(201).json({
          ...newCampaign,
          walletCreated: campaignWalletAddress !== user.walletAddress,
          campaignWalletAddress: campaignWalletAddress,
          debug: walletCreationDebug
        });

      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error: unknown) {
    console.error('API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return res.status(500).json({ error: 'Internal Server Error', details: errorMessage });
  }
}

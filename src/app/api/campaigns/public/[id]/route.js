import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

// Test campaign data for development
const testCampaign = {
  id: "cmdq18l4f0002vuywp3otjtvc",
  name: "קמפיין לעזרה לילדים",
  title: "קמפיין לעזרה לילדים",
  shortDescription: "עזרו לנו לגייס כספים לתמיכה בילדים נזקקים בקהילה שלنו",
  longDescription: "אנו מבקשים את עזרתכם בגיוס כספים למען ילדים נזקקים בקהילה שלנו. הכספים שייאספו ישמשו למימון תוכניות חינוכיות, ארוחות, ציוד לימודי וטיפולים רפואיים.\n\nבשנה האחרונה, הצלחנו לעזור ליותר מ-200 ילדים, אך עדיין יש צורך גדול. עם תמיכתכם, נוכל להגיע ליותר ילדים ולהעניק להם את התמיכה שהם זקוקים לה.\n\nכל תרומה, קטנה כגדולה, תעשה הבדל משמעותי בחייהם של ילדים אלה. תודה על תמיכתכם!",
  financialGoal: 50000,
  startDate: new Date("2025-05-01"),
  endDate: new Date("2025-07-31"),
  autoCompleteOnGoal: true,
  
  // Media
  headerImageUrl: "/uploads/9991b83a-bd9b-40dc-8b7d-527ae8d9f3a7.jpg",
  videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  
  // Design
  colorPalette: JSON.stringify({
    primary: "#2C3E50",
    secondary: "#3498DB",
    accent: "#E74C3C",
    background: "#ECF0F1"
  }),
  interfaceDescription: "ממשק נקי ומודרני עם דגש על תמונות של ילדים שנעזרו בתוכנית",
  
  // Settings
  allowDonorMessages: true,
  allowAnonymousDonations: true,
  showDonationsPublicly: true,
  mosadID: '123456',
  apiValid: 'TEST_API_VALID',
  
  // Creator
  creatorId: "user-1",
  creator: {
    firstName: "דוד",
    lastName: "כהן"
  },
  
  // Sample donations
  donations: [
    {
      id: "donation-1",
      amount: 100,
      isAnonymous: true,
      message: null,
      donorName: "אנונימי",
      createdAt: new Date("2025-05-02")
    },
    {
      id: "donation-2",
      amount: 250,
      isAnonymous: false,
      message: "בהצלחה עם הקמפיין המדהים!",
      donorName: "שרה לוי",
      createdAt: new Date("2025-05-03")
    }
  ]
};

const prisma = new PrismaClient();
const isDev = process.env.NODE_ENV === 'development';

export async function GET(request, { params }) {
  console.log('🔥 API ROUTE START - /api/campaigns/public/[id]');
  console.log('🔥 Received params:', params);
  console.log('🔥 Environment:', process.env.NODE_ENV);
  
  const resolvedParams = await params;
  const { id } = resolvedParams;

  if (!id) {
    console.log('❌ API ROUTE ERROR: No ID provided');
    return NextResponse.json({ message: 'Campaign ID is required' }, { status: 400 });
  }

  console.log('🔥 Looking for campaign with ID:', id);
  console.log('🔥 Is development mode:', isDev);

  try {
    let campaign = null;

    console.log('🔍 API ROUTE: Always trying database first');
    // Always try database first
    campaign = await prisma.campaign.findUnique({
      where: {
        id: id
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
          orderBy: {
            createdAt: 'desc'
          },
          select: {
            id: true,
            amount: true,
            message: true,
            donorName: true,
            isAnonymous: true,
            isFake: true,
            createdAt: true
          }
        }
      }
    });
    console.log('🔍 API ROUTE: Database query result:', campaign ? 'Found real campaign' : 'Not found in database');

    // If not found in database and in development, use test data as fallback
    if (!campaign && isDev && /^c[a-z0-9]{24}$/.test(id)) {
      console.log('✅ API ROUTE: Using test campaign data as fallback for ID:', id);
      // Create test campaign with the requested ID
      campaign = {
        ...testCampaign,
        id: id  // Use the actual requested ID
      };
    }

    if (!campaign) {
      console.log('❌ API ROUTE ERROR: Campaign not found');
      return NextResponse.json({ message: 'Campaign not found' }, { status: 404 });
    }

    console.log('✅ API ROUTE: Campaign found, preparing response');
    console.log('✅ API ROUTE: Campaign title:', campaign.title || campaign.name);

    // Calculate total donations (including fake donations for public display)
    const totalDonations = campaign.donations
      .reduce((sum, donation) => sum + donation.amount, 0);

    // Format donations for public display (including fake donations)
    const formattedDonations = campaign.donations.map(donation => ({
      id: donation.id,
      amount: donation.amount,
      message: donation.message,
      donorName: donation.isAnonymous ? 'תורם אנונימי' : donation.donorName,
      createdAt: donation.createdAt
    }));

    // Return campaign data with public-safe information
    const responseData = {
      ...campaign,
      currentAmount: totalDonations,
      donations: campaign.showDonationsPublicly ? formattedDonations : []
    };
    
    console.log('✅ API ROUTE: Response prepared successfully');
    console.log('✅ API ROUTE: Response keys:', Object.keys(responseData));
    console.log('✅ API ROUTE: Sending response with status 200');
    
    return NextResponse.json(responseData);
  } catch (error) {
    console.error('❌ API ROUTE ERROR:', error);
    console.error('❌ API ROUTE ERROR Stack:', error.stack);
    return NextResponse.json({ message: 'Internal server error', error: error.message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
    console.log('🔥 API ROUTE END - Prisma disconnected');
  }
}

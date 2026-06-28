import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

// Test campaign data for development
const testCampaign = {
  id: "test-campaign-1",
  name: "קמפיין לעזרה לילדים",
  title: "קמפיין לעזרה לילדים",
  shortDescription: "עזרו לנו לגייס כספים לתמיכה בילדים נזקקים בקהילה שלנו",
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
    primary: "#2ea7ff",
    secondary: "#0f172a",
    accent: "#2ea7ff",
    background: "#ffffff"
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
    id: "user-1",
    firstName: "דוד",
    lastName: "כהן",
    email: "david@example.com"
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
    },
    {
      id: "donation-3",
      amount: 500,
      isAnonymous: false,
      message: "תמשיכו בעבודה הנהדרת",
      donorName: "יעקב ישראלי",
      createdAt: new Date("2025-05-04")
    }
  ]
};

// Initialize Prisma client
const prisma = new PrismaClient();

// Check if we're in development mode
const isDev = process.env.NODE_ENV === 'development';

export async function GET(request, { params }) {
  const resolvedParams = await params;
  const { campaignName } = resolvedParams;

  if (!campaignName) {
    return NextResponse.json({ message: 'Campaign name is required' }, { status: 400 });
  }

  try {
    let campaign;
    
    // In development mode, use test data for easier testing
    if (isDev) {
      // Check if the campaignName matches any of our test campaigns
      const decodedName = decodeURIComponent(campaignName);
      
      if (decodedName === 'test' || decodedName === testCampaign.name) {
        campaign = testCampaign;
      } else if (decodedName === 'קמפיין לשיפוץ בית ספר') {
        campaign = {
          ...testCampaign,
          id: "test-campaign-2",
          name: "קמפיין לשיפוץ בית ספר",
          title: "קמפיין לשיפוץ בית ספר",
          shortDescription: "עזרו לנו לשפץ את בית הספר המקומי ולשפר את סביבת הלימודים",
          financialGoal: 75000,
          headerImageUrl: "/uploads/686e40bc-4b1b-4083-a5f0-5b0de5583f27.jpg",
          colorPalette: JSON.stringify({
            primary: "#2ea7ff",
            secondary: "#0f172a",
            accent: "#2ea7ff",
            background: "#ffffff"
          })
        };
      } else if (decodedName === 'קמפיין לציוד רפואי') {
        campaign = {
          ...testCampaign,
          id: "test-campaign-3",
          name: "קמפיין לציוד רפואי",
          title: "קמפיין לציוד רפואי",
          shortDescription: "עזרו לנו לרכוש ציוד רפואי חיוני לבית החולים המקומי",
          financialGoal: 120000,
          headerImageUrl: "/uploads/d1ecc9fb-ddf4-4274-90f4-787ab14222bd.jpg",
          colorPalette: JSON.stringify({
            primary: "#2ea7ff",
            secondary: "#0f172a",
            accent: "#2ea7ff",
            background: "#ffffff"
          })
        };
      }
    }
    
    // If no test campaign was found and we're not in dev mode, try the database
    if (!campaign && !isDev) {
      // Find campaign by name in the database
      campaign = await prisma.campaign.findFirst({
        where: {
          name: {
            equals: decodeURIComponent(campaignName)
          }
        },
        include: {
          creator: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          donations: {
            where: {
              paymentStatus: 'completed'
            },
            orderBy: {
              createdAt: 'desc'
            },
            take: 5, // Get only the 5 most recent donations
            select: {
              id: true,
              amount: true,
              isAnonymous: true,
              isFake: true,
              message: true,
              donorName: true,
              createdAt: true,
              donor: {
                select: {
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        }
      });
    }

    if (!campaign) {
      return NextResponse.json({ message: 'Campaign not found' }, { status: 404 });
    }

    // Calculate total donations (including fake donations for public display)
    const totalDonations = campaign.donations
      .reduce((sum, donation) => sum + donation.amount, 0);

    // Format donations to protect privacy according to campaign settings
    const formattedDonations = campaign.donations.map(donation => {
      // If anonymous donations are allowed and this donation is anonymous
      if (campaign.allowAnonymousDonations && donation.isAnonymous) {
        return {
          ...donation,
          donorName: 'Anonymous',
          donor: null
        };
      }

      // If the donation has a user account associated
      if (donation.donor) {
        return {
          ...donation,
          donorName: `${donation.donor.firstName} ${donation.donor.lastName}`,
          donor: null // Remove the donor object to simplify the response
        };
      }

      // Otherwise, return as is (with donorName provided during donation)
      return donation;
    });

    // Return the campaign with formatted donations
    return NextResponse.json({
      ...campaign,
      currentAmount: totalDonations,
      donations: campaign.showDonationsPublicly ? formattedDonations : []
    });
  } catch (error) {
    console.error('Error fetching campaign by name:', error);
    return NextResponse.json({ message: 'Internal server error', error: error.message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

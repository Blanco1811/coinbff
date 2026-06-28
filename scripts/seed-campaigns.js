// Script to seed the database with test campaigns
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Starting to seed campaigns...');

    // Check if we have any users
    const userCount = await prisma.user.count();
    let testUser;

    if (userCount === 0) {
      console.log('No users found. Creating a test user...');
      testUser = await prisma.user.create({
        data: {
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          phone: '0501234567',
          password: '$2a$10$GQT32cXTEf9MNOcXr3eA3OL4jciNjyQAX.plZYbr1CmJayjEXgK6u', // hashed "password123"
        }
      });
      console.log(`Created test user with ID: ${testUser.id}`);
    } else {
      // Get first user from database to use as creator
      testUser = await prisma.user.findFirst();
      console.log(`Using existing user with ID: ${testUser.id}`);
    }

    // Sample campaign data
    const campaignData = [
      {
        name: 'עזרה לילדים נזקקים',
        shortDescription: 'עזרה לילדים נזקקים במזון, ביגוד וציוד לבית הספר',
        longDescription: 'מטרת הקמפיין היא לגייס כספים לעזור לילדים ממשפחות נזקקות לקבל את הציוד הבסיסי שהם צריכים לחיי היום יום ולבית הספר. הכסף יוקדש לרכישת מזון, ביגוד, ציוד לבית הספר ועוד.',
        financialGoal: 50000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days from now
        autoCompleteOnGoal: true,
        mainImage: 'https://example.com/images/children-campaign.jpg',
        imageGallery: JSON.stringify(['https://example.com/images/gallery1.jpg', 'https://example.com/images/gallery2.jpg']),
        videoUrl: 'https://www.youtube.com/watch?v=example',
        colorPalette: JSON.stringify({ primary: '#3498db', secondary: '#2ecc71', accent: '#e74c3c' }),
        interfaceDescription: 'ממשק פשוט עם כפתורים עגולים ועיצוב נקי',
        creatorId: testUser.id,
        isRegisteredCharity: true,
        charityInfo: {
          create: {
            charityName: 'עמותת עזרה לילד',
            charityNumber: '580123456',
            managementApprovalDocument: 'https://example.com/documents/approval.pdf'
          }
        },
        allowDonorMessages: true,
        allowAnonymousDonations: true,
        showDonationsPublicly: true
      },
      {
        name: 'תמיכה בניצולי שואה',
        shortDescription: 'עזרה לניצולי שואה קשישים בקהילה',
        longDescription: 'קמפיין זה מיועד לגיוס כספים לעזרה לניצולי שואה קשישים בקהילה. הכסף ישמש למימון ארוחות חמות, טיפול רפואי, ומוצרים נחוצים אחרים.',
        financialGoal: 75000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60), // 60 days from now
        autoCompleteOnGoal: false,
        mainImage: 'https://example.com/images/survivors-campaign.jpg',
        creatorId: testUser.id,
        isRegisteredCharity: false,
        allowDonorMessages: true,
        allowAnonymousDonations: true,
        showDonationsPublicly: true
      },
      {
        name: 'מימון ניתוח מציל חיים',
        shortDescription: 'עזרה למימון ניתוח דחוף לילד חולה',
        longDescription: 'אנחנו מגייסים כסף לעזור למשפחתו של דני בן ה-8 שזקוק לניתוח מציל חיים. הניתוח עולה כסף רב והמשפחה אינה יכולה לשלם עבורו.',
        financialGoal: 120000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45), // 45 days from now
        autoCompleteOnGoal: true,
        mainImage: 'https://example.com/images/surgery-campaign.jpg',
        videoUrl: 'https://www.youtube.com/watch?v=example2',
        creatorId: testUser.id,
        isRegisteredCharity: false,
        allowDonorMessages: true,
        allowAnonymousDonations: true,
        showDonationsPublicly: false
      },
      {
        name: 'שיפוץ מרכז קהילתי',
        shortDescription: 'גיוס לשיפוץ מרכז קהילתי בשכונה',
        longDescription: 'המרכז הקהילתי שלנו זקוק לשיפוץ דחוף. אנו מבקשים את עזרתכם במימון חומרי בניין, ריהוט חדש ושיפוץ התשתיות.',
        financialGoal: 200000,
        startDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15), // Started 15 days ago
        endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 75), // 75 days from now
        autoCompleteOnGoal: false,
        mainImage: 'https://example.com/images/community-center.jpg',
        imageGallery: JSON.stringify(['https://example.com/images/center1.jpg', 'https://example.com/images/center2.jpg']),
        creatorId: testUser.id,
        isRegisteredCharity: true,
        charityInfo: {
          create: {
            charityName: 'עמותת פיתוח קהילתי',
            charityNumber: '580654321',
            managementApprovalDocument: 'https://example.com/documents/community-approval.pdf'
          }
        },
        allowDonorMessages: true,
        allowAnonymousDonations: true,
        showDonationsPublicly: true
      },
      {
        name: 'מימון ציוד לימודי לסטודנטים',
        shortDescription: 'עזרה לסטודנטים ממשפחות מעוטות יכולת',
        longDescription: 'מטרת הקמפיין היא לעזור לסטודנטים ממשפחות מעוטות יכולת לרכוש ציוד לימודי כגון מחשבים, ספרים, וציוד אחר הנדרש ללימודים.',
        financialGoal: 80000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90), // 90 days from now
        autoCompleteOnGoal: false,
        mainImage: 'https://example.com/images/students-campaign.jpg',
        creatorId: testUser.id,
        isRegisteredCharity: false,
        allowDonorMessages: true,
        allowAnonymousDonations: false,
        showDonationsPublicly: true
      }
    ];

    // Create campaigns
    for (const data of campaignData) {
      const campaign = await prisma.campaign.create({
        data
      });
      console.log(`Created campaign: ${campaign.name} with ID: ${campaign.id}`);
    }

    // Create some sample donations
    const campaigns = await prisma.campaign.findMany({ take: 2 });
    
    // Add donations to first two campaigns
    for (const campaign of campaigns) {
      // Anonymous donation
      await prisma.donation.create({
        data: {
          campaignId: campaign.id,
          amount: 250,
          isAnonymous: true,
          message: 'בהצלחה בקמפיין!',
          donorName: 'תורם אנונימי',
          donorEmail: 'anonymous@example.com',
          paymentStatus: 'completed',
          paymentMethod: 'credit_card',
          paymentReference: 'pay_' + Math.random().toString(36).substring(2, 15)
        }
      });

      // Donation from the test user
      await prisma.donation.create({
        data: {
          campaignId: campaign.id,
          donorId: testUser.id,
          amount: 500,
          isAnonymous: false,
          message: 'קמפיין חשוב מאוד. אני שמח לתרום!',
          paymentStatus: 'completed',
          paymentMethod: 'credit_card',
          paymentReference: 'pay_' + Math.random().toString(36).substring(2, 15)
        }
      });

      console.log(`Added donations to campaign: ${campaign.name}`);
    }

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function addSampleUpdates() {
  try {
    console.log('Adding sample updates...');

    // Sample updates with different types
    const updates = [
      {
        title: "Welcome to CoinBFF Platform!",
        content: "We're excited to launch our new fundraising platform. Create campaigns, connect with supporters, and make a difference in your community. Join thousands of users already making an impact!",
        type: "announcement",
        isActive: true,
        priority: 10
      },
      {
        title: "New Campaign Analytics Dashboard",
        content: "Track your campaign performance with our new analytics dashboard. View real-time donations, monitor goal progress, and understand your supporter demographics better than ever before.",
        type: "feature",
        isActive: true,
        priority: 8
      },
      {
        title: "Enhanced Security Features",
        content: "Your security is our priority. We've implemented advanced encryption and multi-factor authentication to keep your donations and personal information safe and secure.",
        type: "general",
        isActive: true,
        priority: 6
      },
      {
        title: "Mobile App Coming Soon",
        content: "Stay tuned for our mobile app launch! Manage your campaigns, track donations, and connect with supporters on the go. Beta testing starts next month.",
        type: "announcement",
        isActive: true,
        priority: 7
      },
      {
        title: "Social Media Integration",
        content: "Share your campaigns directly to Facebook, Twitter, and Instagram with our new social media integration. Reach more supporters and amplify your impact with just one click.",
        type: "feature",
        isActive: true,
        priority: 5
      }
    ];

    // Add each update to the database
    for (const updateData of updates) {
      const update = await prisma.update.create({
        data: updateData
      });
      console.log(`✅ Created update: ${update.title}`);
    }

    console.log('\n🎉 Sample updates added successfully!');
    console.log(`📊 Total updates in database: ${await prisma.update.count()}`);

  } catch (error) {
    console.error('❌ Error adding sample updates:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addSampleUpdates();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function addSampleCampaigns() {
  try {
    console.log('Adding sample campaigns...');

    // First, let's check if we have any users to associate campaigns with
    const users = await prisma.user.findMany();
    
    if (users.length === 0) {
      console.log('No users found. Creating a sample user first...');
      const sampleUser = await prisma.user.create({
        data: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          password: 'hashedpassword123', // In real app, this would be properly hashed
          phone: '+1234567890'
        }
      });
      users.push(sampleUser);
    }

    const creatorId = users[0].id;

    // Sample campaigns
    const campaigns = [
      {
        name: "Help Build Clean Water Wells",
        shortDescription: "Bringing clean water to remote communities in need",
        longDescription: "Our mission is to provide access to clean, safe drinking water for communities that have been without this basic necessity. With your help, we can build sustainable water wells that will serve hundreds of families for years to come. Every donation makes a real difference in someone's life.",
        financialGoal: 50000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
        mainImage: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400",
        creatorId: creatorId,
        promotedToHome: true, // This will be featured
        autoCompleteOnGoal: false,
        allowDonorMessages: true,
        allowAnonymousDonations: true,
        showDonationsPublicly: true
      },
      {
        name: "School Library Renovation Project",
        shortDescription: "Transforming our local school library into a modern learning space",
        longDescription: "The Jefferson Elementary School library hasn't been updated in over 20 years. We're raising funds to create a modern, technology-equipped learning environment that will inspire the next generation of readers and learners. This project will benefit over 500 students annually.",
        financialGoal: 25000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
        mainImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
        creatorId: creatorId,
        promotedToHome: false,
        autoCompleteOnGoal: false,
        allowDonorMessages: true,
        allowAnonymousDonations: true,
        showDonationsPublicly: true
      },
      {
        name: "Community Garden Initiative",
        shortDescription: "Creating sustainable food sources and bringing neighbors together",
        longDescription: "Our community garden project aims to transform unused urban space into a thriving garden that provides fresh produce to local families while building stronger neighborhood connections. We'll provide gardening education, tools, and create a beautiful green space for everyone to enjoy.",
        financialGoal: 15000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
        mainImage: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400",
        creatorId: creatorId,
        promotedToHome: true, // This will be featured
        autoCompleteOnGoal: false,
        allowDonorMessages: true,
        allowAnonymousDonations: true,
        showDonationsPublicly: true
      },
      {
        name: "Emergency Animal Shelter Fund",
        shortDescription: "Supporting rescued animals with medical care and shelter",
        longDescription: "Our local animal shelter is overwhelmed with rescued pets needing medical attention and care. This emergency fund will help cover veterinary bills, provide proper nutrition, and maintain safe shelter facilities. Your donation directly saves lives and helps animals find loving homes.",
        financialGoal: 35000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000), // 120 days from now
        mainImage: "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400",
        creatorId: creatorId,
        promotedToHome: false,
        autoCompleteOnGoal: false,
        allowDonorMessages: true,
        allowAnonymousDonations: true,
        showDonationsPublicly: true
      },
      {
        name: "Youth Sports Equipment Drive",
        shortDescription: "Providing sports equipment for underprivileged youth programs",
        longDescription: "Many talented young athletes lack access to quality sports equipment. This campaign aims to purchase new gear for local youth sports programs, ensuring that every child has the opportunity to participate regardless of their family's financial situation. Sports teach valuable life skills and keep kids active and engaged.",
        financialGoal: 20000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 75 * 24 * 60 * 60 * 1000), // 75 days from now
        mainImage: "https://images.unsplash.com/photo-1546450411-8a9e58698eca?w=400",
        creatorId: creatorId,
        promotedToHome: true, // This will be featured
        autoCompleteOnGoal: false,
        allowDonorMessages: true,
        allowAnonymousDonations: true,
        showDonationsPublicly: true
      }
    ];

    // Add each campaign to the database
    for (const campaignData of campaigns) {
      const campaign = await prisma.campaign.create({
        data: campaignData
      });
      console.log(`✅ Created campaign: ${campaign.name} (Promoted: ${campaign.promotedToHome})`);
      
      // Add some sample donations to make it more realistic
      const donationCount = Math.floor(Math.random() * 10) + 5; // 5-14 donations
      for (let i = 0; i < donationCount; i++) {
        const donationAmount = Math.floor(Math.random() * 500) + 25; // $25-$524
        await prisma.donation.create({
          data: {
            campaignId: campaign.id,
            amount: donationAmount,
            isAnonymous: Math.random() > 0.7, // 30% anonymous
            donorName: Math.random() > 0.7 ? null : `Donor ${i + 1}`,
            donorEmail: Math.random() > 0.7 ? null : `donor${i + 1}@example.com`,
            message: Math.random() > 0.5 ? `Great cause! Keep up the good work!` : null,
            paymentStatus: 'completed',
            paymentMethod: 'credit_card'
          }
        });
      }
    }

    const totalCampaigns = await prisma.campaign.count();
    const promotedCampaigns = await prisma.campaign.count({ where: { promotedToHome: true } });
    
    console.log('\n🎉 Sample campaigns added successfully!');
    console.log(`📊 Total campaigns: ${totalCampaigns}`);
    console.log(`⭐ Promoted campaigns: ${promotedCampaigns}`);

  } catch (error) {
    console.error('❌ Error adding sample campaigns:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addSampleCampaigns();
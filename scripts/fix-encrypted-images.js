const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function fixEncryptedImages() {
  console.log('🔧 Fixing encrypted image references...\n');

  const placeholderUrl = '/uploads/placeholder-campaign.jpg';
  const updates = [];

  // List of affected campaigns with encrypted images
  const affectedCampaigns = [
    { id: 'cmf2lpwf10001rhw1l5vmhoue', name: 'איזה כיף לתרום' },
    { id: 'cmf2n2htb0001rhhxsdgnw7bn', name: 'test' },
    { id: 'cmgnb1qg3000brhgubqnvxczv', name: 'Sara Avrahami' },
    { id: 'cmh6djjci0001rhqh9wuqc8bb', name: 'test' },
  ];

  for (const campaign of affectedCampaigns) {
    try {
      await prisma.campaign.update({
        where: { id: campaign.id },
        data: { mainImage: placeholderUrl },
      });
      updates.push(`✅ Updated ${campaign.name} (${campaign.id})`);
    } catch (error) {
      updates.push(`❌ Failed to update ${campaign.name}: ${error.message}`);
    }
  }

  console.log('Results:');
  updates.forEach(msg => console.log(msg));
  console.log('\n⚠️  IMPORTANT: Please re-upload the correct images for these campaigns!');

  await prisma.$disconnect();
}

fixEncryptedImages().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});

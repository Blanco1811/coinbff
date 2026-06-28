const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkCampaignSchema() {
  try {
    console.log('Checking campaign schema...');
    
    // Try to find a campaign and see what fields are available
    const campaign = await prisma.campaign.findFirst();
    
    if (campaign) {
      console.log('✅ Found campaign:', campaign.id);
      console.log('📋 Campaign fields available:');
      console.log('- name:', typeof campaign.name);
      console.log('- promotedToHome:', typeof campaign.promotedToHome, '=', campaign.promotedToHome);
      
      // Try to update the promotedToHome field
      try {
        const updated = await prisma.campaign.update({
          where: { id: campaign.id },
          data: { promotedToHome: !campaign.promotedToHome }
        });
        console.log('✅ Successfully updated promotedToHome to:', updated.promotedToHome);
        
        // Revert the change
        await prisma.campaign.update({
          where: { id: campaign.id },
          data: { promotedToHome: campaign.promotedToHome }
        });
        console.log('✅ Reverted change successfully');
        
      } catch (updateError) {
        console.error('❌ Error updating promotedToHome field:', updateError.message);
        console.error('Error code:', updateError.code);
      }
    } else {
      console.log('❌ No campaigns found in database');
    }
    
  } catch (error) {
    console.error('❌ Error checking schema:', error.message);
    console.error('Error code:', error.code);
  } finally {
    await prisma.$disconnect();
  }
}

checkCampaignSchema();
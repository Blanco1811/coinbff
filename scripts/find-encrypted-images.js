const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function findEncryptedImages() {
  console.log('🔍 Searching for encrypted images in database...\n');

  const uploadsDir = path.join(process.cwd(), 'public/uploads');
  const issues = [];

  // Check campaigns
  const campaigns = await prisma.campaign.findMany({
    select: {
      id: true,
      name: true,
      mainImage: true,
      imageGallery: true,
    },
  });

  for (const campaign of campaigns) {
    // Check main image
    if (campaign.mainImage && campaign.mainImage.startsWith('/uploads/')) {
      const filename = campaign.mainImage.replace('/uploads/', '');
      const filePath = path.join(uploadsDir, filename);
      const weaxPath = filePath + '.weax';

      if (!fs.existsSync(filePath) && fs.existsSync(weaxPath)) {
        issues.push({
          type: 'Campaign Main Image',
          campaignId: campaign.id,
          campaignName: campaign.name,
          url: campaign.mainImage,
          issue: 'File encrypted with .weax extension',
        });
      }
    }

    // Check image gallery
    if (campaign.imageGallery) {
      try {
        const gallery = JSON.parse(campaign.imageGallery);
        if (Array.isArray(gallery)) {
          for (const imageUrl of gallery) {
            if (imageUrl && imageUrl.startsWith('/uploads/')) {
              const filename = imageUrl.replace('/uploads/', '');
              const filePath = path.join(uploadsDir, filename);
              const weaxPath = filePath + '.weax';

              if (!fs.existsSync(filePath) && fs.existsSync(weaxPath)) {
                issues.push({
                  type: 'Campaign Gallery Image',
                  campaignId: campaign.id,
                  campaignName: campaign.name,
                  url: imageUrl,
                  issue: 'File encrypted with .weax extension',
                });
              }
            }
          }
        }
      } catch (e) {
        // Invalid JSON, skip
      }
    }
  }

  // Check charity documents
  const charityInfos = await prisma.charityInfo.findMany({
    select: {
      id: true,
      campaignId: true,
      managementApprovalDocument: true,
      campaign: {
        select: {
          name: true,
        },
      },
    },
  });

  for (const charity of charityInfos) {
    if (charity.managementApprovalDocument && charity.managementApprovalDocument.startsWith('/uploads/')) {
      const filename = charity.managementApprovalDocument.replace('/uploads/', '');
      const filePath = path.join(uploadsDir, filename);
      const weaxPath = filePath + '.weax';

      if (!fs.existsSync(filePath) && fs.existsSync(weaxPath)) {
        issues.push({
          type: 'Charity Document',
          campaignId: charity.campaignId,
          campaignName: charity.campaign.name,
          url: charity.managementApprovalDocument,
          issue: 'File encrypted with .weax extension',
        });
      }
    }
  }

  // Print results
  if (issues.length === 0) {
    console.log('✅ No encrypted image issues found!');
  } else {
    console.log(`❌ Found ${issues.length} encrypted file(s):\n`);
    issues.forEach((issue, index) => {
      console.log(`${index + 1}. ${issue.type}`);
      console.log(`   Campaign: ${issue.campaignName} (ID: ${issue.campaignId})`);
      console.log(`   URL: ${issue.url}`);
      console.log(`   Issue: ${issue.issue}\n`);
    });

    // Save to file
    const reportPath = path.join(process.cwd(), 'encrypted-images-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(issues, null, 2));
    console.log(`📄 Full report saved to: ${reportPath}`);
  }

  await prisma.$disconnect();
}

findEncryptedImages().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});

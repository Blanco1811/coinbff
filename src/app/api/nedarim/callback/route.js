import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import { sendDonationCompletedEmailById } from '@/lib/donationNotification';

const prisma = new PrismaClient();

export async function POST(request) {
  console.log('🔥 Nedarim callback received');
  
  try {
    const body = await request.text();
    console.log('📝 Raw Nedarim callback data:', body);
    
    // Parse the callback data
    let callbackData;
    try {
      callbackData = JSON.parse(body);
    } catch {
      // If it's not JSON, try to parse as URL-encoded
      const urlParams = new URLSearchParams(body);
      callbackData = Object.fromEntries(urlParams.entries());
    }
    
    console.log('📋 Parsed Nedarim callback data:', callbackData);
    
    // Extract relevant information from Nedarim callback
    // Normalize fields from various Nedarim schemas
    const Success = callbackData.Success ?? callbackData.success;
    const Status = callbackData.Status ?? callbackData.status;
    const TransactionId = callbackData.TransactionId ?? callbackData.transaction_id ?? callbackData.transactionId ?? callbackData.Shovar ?? callbackData.Reference;
    const Param1 = callbackData.Param1 ?? callbackData.param1; // Our donation ID
    const Reference = callbackData.Reference ?? callbackData.Shovar ?? callbackData.reference;
    const Error = callbackData.Error ?? callbackData.error;
    const ErrorCode = callbackData.ErrorCode ?? callbackData.errorCode;

    // Validate that we have the required data
    if (!Param1) {
      console.error('❌ Missing donation ID in callback');
      return NextResponse.json({ error: 'Missing donation ID' }, { status: 400 });
    }
    
    const donationId = Param1;
    
    // Find the donation in our database
    const donation = await prisma.donation.findUnique({
      where: { id: donationId },
      include: {
        campaign: true
      }
    });
    
    if (!donation) {
      console.error('❌ Donation not found:', donationId);
      return NextResponse.json({ error: 'Donation not found' }, { status: 404 });
    }
    
    console.log('💰 Found donation:', donation.id, 'Amount:', donation.amount);
    
    // Determine success across variants (Success/Status)
    const statusStr = (Status ?? Success ?? '').toString().toLowerCase();
    const isSuccess = statusStr === 'ok' || statusStr === 'success' || statusStr === 'true' || statusStr === '1';

    if (isSuccess) {
      console.log('✅ Payment successful for donation:', donationId);
      
      // Update donation status to completed
      await prisma.donation.update({
        where: { id: donationId },
        data: {
          paymentStatus: 'completed',
          transactionId: TransactionId || Reference,
          nedarimCallback: JSON.stringify(callbackData),
          updatedAt: new Date()
        }
      });
      
      // Note: Campaign totals are calculated dynamically from completed donations
      // No need to update a totalRaised field since it doesn't exist in the schema
      console.log('✅ Donation completed successfully');

      // Send notification only on first transition to completed
      if (donation.paymentStatus !== 'completed') {
        await sendDonationCompletedEmailById(donationId);
      }

      // Send success response to Nedarim
      return NextResponse.json({ 
        status: 'success',
        message: 'Payment processed successfully',
        donationId: donationId,
        transactionId: TransactionId || Reference
      });
      
    } else {
      console.log('❌ Payment failed for donation:', donationId, 'Error:', Error);
      
      // Update donation status to failed
      await prisma.donation.update({
        where: { id: donationId },
        data: {
          paymentStatus: 'failed',
          failureReason: Error || `Error code: ${ErrorCode}`,
          nedarimCallback: JSON.stringify(callbackData),
          updatedAt: new Date()
        }
      });
      
      return NextResponse.json({ 
        status: 'failed',
        message: 'Payment failed',
        error: Error || `Error code: ${ErrorCode}`,
        donationId: donationId
      }, { status: 400 });
    }
    
  } catch (error) {
    console.error('❌ Error processing Nedarim callback:', error);
    
    return NextResponse.json({ 
      error: 'Internal server error',
      message: error.message 
    }, { status: 500 });
    
  } finally {
    await prisma.$disconnect();
  }
}

// Also handle GET requests for testing
export async function GET(request) {
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams.entries());
  
  console.log('🔥 Nedarim GET callback received:', params);
  
  // Process the same way as POST
  return POST(request);
}

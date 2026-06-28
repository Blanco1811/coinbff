import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Detailed debugging
    const apiKey = process.env.RESEND_API_KEY;
    console.log('=== EMAIL TEST DEBUG ===');
    console.log('Target email:', email);
    console.log('API key exists:', !!apiKey);
    console.log('API key starts with:', apiKey ? apiKey.substring(0, 10) + '...' : 'NONE');
    console.log('NODE_ENV:', process.env.NODE_ENV);
    
    if (!apiKey) {
      throw new Error('RESEND_API_KEY environment variable is not set');
    }

    console.log('Initializing Resend client...');
    const testResend = new Resend(apiKey);
    
    console.log('Sending test email...');
    const data = await testResend.emails.send({
      from: 'CoinBFF Test <onboarding@resend.dev>',
      to: email,
      subject: 'Test Email from CoinBFF - ' + new Date().toISOString(),
      html: `
        <h1>✅ Test Email Success!</h1>
        <p>This email was sent at: ${new Date().toISOString()}</p>
        <p>If you receive this, your email system is working perfectly!</p>
        <p>API Key used: ${apiKey.substring(0, 10)}...</p>
      `,
    });

    console.log('✅ Email sent successfully! Response:', JSON.stringify(data, null, 2));

    return NextResponse.json({
      success: true,
      message: 'Test email sent successfully',
      timestamp: new Date().toISOString(),
      resendResponse: data
    });

  } catch (error) {
    console.error('❌ Email sending failed:');
    console.error('Error type:', error?.constructor?.name);
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
    console.error('Full error:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
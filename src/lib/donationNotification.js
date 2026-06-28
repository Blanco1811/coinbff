import { Resend } from 'resend';
import { prisma } from '@/lib/db';

const EMAIL_FROM = 'CoinBFF <onboarding@resend.dev>';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatAmount(amount, currency = 'ILS') {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  } catch {
    return `${amount}`;
  }
}

export async function sendDonationCompletedEmailById(donationId) {
  try {
    if (!donationId) {
      return { sent: false, reason: 'missing_donation_id' };
    }

    const recipient =
      process.env.NEXT_PUBLIC_NEDARIM_ERROR_EMAIL ||
      process.env.NEDARIM_ERROR_EMAIL;

    if (!recipient) {
      console.warn('Donation email skipped: NEXT_PUBLIC_NEDARIM_ERROR_EMAIL is not set');
      return { sent: false, reason: 'missing_recipient' };
    }

    if (!process.env.RESEND_API_KEY) {
      console.warn('Donation email skipped: RESEND_API_KEY is not set');
      return { sent: false, reason: 'missing_resend_key' };
    }

    const donation = await prisma.donation.findUnique({
      where: { id: donationId },
      include: {
        campaign: {
          select: {
            name: true,
            currency: true,
          },
        },
        donor: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    if (!donation) {
      return { sent: false, reason: 'donation_not_found' };
    }

    if (donation.isFake || donation.paymentStatus !== 'completed') {
      return { sent: false, reason: 'not_completed_real_donation' };
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const campaignName = donation.campaign?.name || donation.campaignId;
    const currency = donation.campaign?.currency || 'ILS';
    const amountLabel = formatAmount(donation.amount, currency);
    const donorName =
      donation.isAnonymous
        ? 'Anonymous'
        : donation.donorName ||
          `${donation.donor?.firstName || ''} ${donation.donor?.lastName || ''}`.trim() ||
          donation.donorEmail ||
          donation.donor?.email ||
          'Unknown';

    await resend.emails.send({
      from: EMAIL_FROM,
      to: recipient,
      subject: `New Donation: ${amountLabel} for "${campaignName}"`,
      html: `
        <h2>New Donation Received</h2>
        <table style="border-collapse:collapse;width:100%;max-width:520px">
          <tr><td style="padding:6px 12px;font-weight:700">Campaign</td><td style="padding:6px 12px">${escapeHtml(campaignName)}</td></tr>
          <tr style="background:#f5f5f5"><td style="padding:6px 12px;font-weight:700">Amount</td><td style="padding:6px 12px">${escapeHtml(amountLabel)}</td></tr>
          <tr><td style="padding:6px 12px;font-weight:700">Donor</td><td style="padding:6px 12px">${escapeHtml(donorName)}</td></tr>
          <tr style="background:#f5f5f5"><td style="padding:6px 12px;font-weight:700">Donation ID</td><td style="padding:6px 12px">${escapeHtml(donation.id)}</td></tr>
          <tr><td style="padding:6px 12px;font-weight:700">Transaction ID</td><td style="padding:6px 12px">${escapeHtml(donation.transactionId || donation.paymentReference || '-')}</td></tr>
          <tr style="background:#f5f5f5"><td style="padding:6px 12px;font-weight:700">Status</td><td style="padding:6px 12px">${escapeHtml(donation.paymentStatus)}</td></tr>
          <tr><td style="padding:6px 12px;font-weight:700">Created</td><td style="padding:6px 12px">${escapeHtml(new Date(donation.createdAt).toISOString())}</td></tr>
        </table>
      `,
    });

    return { sent: true };
  } catch (error) {
    console.error('Failed to send donation notification email:', error);
    return { sent: false, reason: 'send_failed' };
  }
}

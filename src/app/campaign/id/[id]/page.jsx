// Server component - pass params to client component for campaign ID
import ClientPage from '../ClientPage';

export default async function CampaignIdPage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;

  console.log('🔧 SERVER: CampaignIdPage received params:', resolvedParams);
  console.log('🔧 SERVER: params type:', typeof resolvedParams);
  console.log('🔧 SERVER: params keys:', resolvedParams ? Object.keys(resolvedParams) : 'null');

  // Convert id param to campaignName format for the ClientPage
  const modifiedParams = {
    campaignName: resolvedParams.id,
  };

  return <ClientPage params={modifiedParams} searchParams={resolvedSearch} />;
}

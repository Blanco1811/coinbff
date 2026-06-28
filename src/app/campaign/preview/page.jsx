// Generic campaign preview page for color testing
import ClientPreview from './ClientPreview';

export default async function CampaignPreviewPage({ searchParams }) {
  const resolvedSearch = await searchParams;
  return <ClientPreview searchParams={resolvedSearch} />;
}

// Server component - pass params to client component
import ClientPage from './ClientPage';

export default async function CampaignPage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  return <ClientPage params={resolvedParams} searchParams={resolvedSearch} />;
}

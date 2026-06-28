'use client';

import { useParams } from 'next/navigation';

export default function ClientLayout({ children }) {
  const { campaignName } = useParams();

  return (
    <div className="campaign-layout">
      {children}
    </div>
  );
}

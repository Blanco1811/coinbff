'use client';

import React, { ReactNode } from 'react';
import { createAppKit } from '@reown/appkit/react';
import { EthersAdapter } from '@reown/appkit-adapter-ethers';
import { mainnet } from '@reown/appkit/networks';

// 1. Get projectId
const projectId = '6de95aa4fab24fdb472a6f88f12d9347';

// 2. Create ethers adapter
const ethersAdapter = new EthersAdapter();

// 3. Create modal/appKit
createAppKit({
  adapters: [ethersAdapter],
  networks: [mainnet],
  metadata: {
    name: 'CoinBFF',
    description: 'CoinBFF Web3 Wallet',
    url: 'https://coinbff.com', // origin must match your domain & subdomain
    icons: ['https://coinbff.com/favicon.ico']
  },
  projectId,
  features: {
    analytics: true // Optional - defaults to your Cloud configuration
  }
});

interface Web3ProviderProps {
  children: ReactNode;
}

export function Web3Provider({ children }: Web3ProviderProps) {
  return <>{children}</>;
}

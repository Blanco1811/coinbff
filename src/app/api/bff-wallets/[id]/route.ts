import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

interface StoredWallet {
  id: string;
  name: string;
  walletAddress: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const DATA_FILE_PATH = path.join(process.cwd(), 'data', 'bff-wallets.json');

function isAdmin(request: NextRequest): boolean {
  const adminPassword = request.headers.get('X-Admin-Password');
  return Boolean(adminPassword && process.env.ADMIN_PASSWORD && adminPassword === process.env.ADMIN_PASSWORD);
}

function isValidWalletAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value);
}

async function ensureDataFile(): Promise<void> {
  const dataDir = path.dirname(DATA_FILE_PATH);
  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(DATA_FILE_PATH);
  } catch {
    await fs.writeFile(DATA_FILE_PATH, '[]', 'utf8');
  }
}

async function readWallets(): Promise<StoredWallet[]> {
  await ensureDataFile();
  const rawFile = await fs.readFile(DATA_FILE_PATH, 'utf8');
  const parsed = JSON.parse(rawFile);
  return Array.isArray(parsed) ? parsed : [];
}

async function writeWallets(wallets: StoredWallet[]): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE_PATH, JSON.stringify(wallets, null, 2), 'utf8');
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const walletAddress = typeof body.walletAddress === 'string' ? body.walletAddress.trim() : '';
    const isActive = body.isActive === undefined ? true : Boolean(body.isActive);

    if (!name || !walletAddress) {
      return NextResponse.json({ error: 'Name and wallet address are required' }, { status: 400 });
    }

    if (!isValidWalletAddress(walletAddress)) {
      return NextResponse.json({ error: 'Wallet address must be a valid Ethereum address' }, { status: 400 });
    }

    const wallets = await readWallets();
    const normalizedAddress = walletAddress.toLowerCase();

    if (wallets.some((wallet) => wallet.id !== id && wallet.walletAddress.toLowerCase() === normalizedAddress)) {
      return NextResponse.json({ error: 'This wallet address already exists in the pinned list' }, { status: 409 });
    }

    let updatedWallet: StoredWallet | null = null;
    const nextWallets = wallets.map((wallet) => {
      if (wallet.id !== id) {
        return wallet;
      }

      updatedWallet = {
        ...wallet,
        name,
        walletAddress,
        isActive,
        updatedAt: new Date().toISOString(),
      };

      return updatedWallet;
    });

    if (!updatedWallet) {
      return NextResponse.json({ error: 'Wallet not found' }, { status: 404 });
    }

    const reorderedWallets = [
      updatedWallet,
      ...nextWallets.filter((wallet) => wallet.id !== id),
    ];

    await writeWallets(reorderedWallets);
    return NextResponse.json(updatedWallet);
  } catch (error) {
    console.error('Error updating BFF wallet:', error);
    return NextResponse.json({ error: 'Failed to update wallet' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const wallets = await readWallets();
    const nextWallets = wallets.filter((wallet) => wallet.id !== id);

    if (nextWallets.length === wallets.length) {
      return NextResponse.json({ error: 'Wallet not found' }, { status: 404 });
    }

    await writeWallets(nextWallets);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting BFF wallet:', error);
    return NextResponse.json({ error: 'Failed to delete wallet' }, { status: 500 });
  }
}

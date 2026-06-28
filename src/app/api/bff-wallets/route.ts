import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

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

function normalizeWalletAddress(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidWalletAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value);
}

function normalizeStoredWallet(rawWallet: unknown): StoredWallet | null {
  const wallet = typeof rawWallet === 'object' && rawWallet !== null ? rawWallet as Record<string, unknown> : null;
  if (!wallet) return null;

  const walletAddress = normalizeWalletAddress(wallet.walletAddress);
  if (!walletAddress) return null;

  const now = new Date().toISOString();

  return {
    id: typeof wallet.id === 'string' && wallet.id.trim() ? wallet.id.trim() : crypto.randomUUID(),
    name: typeof wallet.name === 'string' && wallet.name.trim() ? wallet.name.trim() : 'Custom wallet',
    walletAddress,
    isActive: wallet.isActive === undefined ? true : Boolean(wallet.isActive),
    createdAt: typeof wallet.createdAt === 'string' && wallet.createdAt ? wallet.createdAt : now,
    updatedAt: typeof wallet.updatedAt === 'string' && wallet.updatedAt ? wallet.updatedAt : now,
  };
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
  if (!Array.isArray(parsed)) return [];

  return parsed
    .map((wallet) => normalizeStoredWallet(wallet))
    .filter((wallet): wallet is StoredWallet => wallet !== null)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

async function writeWallets(wallets: StoredWallet[]): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE_PATH, JSON.stringify(wallets, null, 2), 'utf8');
}

export async function GET(request: NextRequest) {
  try {
    const includeAll = request.nextUrl.searchParams.get('all') === 'true';
    const wallets = await readWallets();

    if (includeAll) {
      if (!isAdmin(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      return NextResponse.json(wallets);
    }

    return NextResponse.json(wallets.filter((wallet) => wallet.isActive));
  } catch (error) {
    console.error('Error fetching BFF wallets:', error);
    return NextResponse.json({ error: 'Failed to fetch wallets' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const walletAddress = normalizeWalletAddress(body.walletAddress);
    const isActive = body.isActive === undefined ? true : Boolean(body.isActive);

    if (!name || !walletAddress) {
      return NextResponse.json({ error: 'Name and wallet address are required' }, { status: 400 });
    }

    if (!isValidWalletAddress(walletAddress)) {
      return NextResponse.json({ error: 'Wallet address must be a valid Ethereum address' }, { status: 400 });
    }

    const wallets = await readWallets();
    const normalizedAddress = walletAddress.toLowerCase();

    if (wallets.some((wallet) => wallet.walletAddress.toLowerCase() === normalizedAddress)) {
      return NextResponse.json({ error: 'This wallet address already exists in the pinned list' }, { status: 409 });
    }

    const now = new Date().toISOString();
    const nextWallet: StoredWallet = {
      id: crypto.randomUUID(),
      name,
      walletAddress,
      isActive,
      createdAt: now,
      updatedAt: now,
    };

    const nextWallets = [nextWallet, ...wallets];
    await writeWallets(nextWallets);

    return NextResponse.json(nextWallet, { status: 201 });
  } catch (error) {
    console.error('Error creating BFF wallet:', error);
    return NextResponse.json({ error: 'Failed to create wallet' }, { status: 500 });
  }
}

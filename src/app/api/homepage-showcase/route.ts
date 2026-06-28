import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

interface ShowcaseItem {
  id: string;
  title: string;
  content: string;
  label: string;
  isActive: boolean;
  priority: number;
}

interface ShowcaseConfig {
  title: string;
  subtitle: string;
  badge: string;
  marketingBadge: string;
  marketingTitle: string;
  marketingSubtitle: string;
  items: ShowcaseItem[];
}

const DATA_FILE_PATH = path.join(process.cwd(), 'data', 'homepage-showcase.json');

const DEFAULT_CONFIG: ShowcaseConfig = {
  title: 'Your Fundraising Platform',
  subtitle: 'Create campaigns, rally your community, and raise funds for the causes that matter most — with full transparency and trust built in.',
  badge: 'How CoinBFF Works',
  marketingBadge: 'Marketing Tools',
  marketingTitle: 'Marketing Tools That Work For You',
  marketingSubtitle: 'Boost your campaign\'s reach with built-in marketing tools — from social sharing and referral links to email templates and analytics dashboards. Everything you need to spread the word and maximize donations, all in one place.',
  items: [
    {
      id: 'item-1',
      title: 'What We Do',
      content: 'CoinBFF makes it easy for anyone to launch a fundraising campaign with clear goals, a compelling story, and real-time progress tracking.',
      label: 'About CoinBFF',
      isActive: true,
      priority: 30
    },
    {
      id: 'item-2',
      title: 'For Donors',
      content: 'Support causes you believe in, follow campaign progress in real time, and donate with confidence knowing exactly where your money goes.',
      label: 'Donors',
      isActive: true,
      priority: 20
    },
    {
      id: 'item-3',
      title: 'For Campaign Creators',
      content: 'Whether you\'re a charity, community group, or individual — set up your campaign in minutes, share your story, and reach supporters worldwide.',
      label: 'Creators',
      isActive: true,
      priority: 10
    }
  ]
};

function normalizeItem(rawItem: unknown, index: number): ShowcaseItem {
  const item = typeof rawItem === 'object' && rawItem !== null ? rawItem as Record<string, unknown> : {};
  const fallbackId = `item-${Date.now()}-${index}`;
  const parsedPriority = Number(item.priority);

  return {
    id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : fallbackId,
    title: typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Placeholder Title',
    content: typeof item.content === 'string' && item.content.trim() ? item.content.trim() : 'Placeholder content.',
    label: typeof item.label === 'string' && item.label.trim() ? item.label.trim() : 'Item',
    isActive: item.isActive === undefined ? true : Boolean(item.isActive),
    priority: Number.isFinite(parsedPriority) ? parsedPriority : 0
  };
}

function normalizeConfig(rawConfig: unknown): ShowcaseConfig {
  const config = typeof rawConfig === 'object' && rawConfig !== null ? rawConfig as Record<string, unknown> : {};
  const items = Array.isArray(config.items) ? config.items : DEFAULT_CONFIG.items;

  return {
    title: typeof config.title === 'string' && config.title.trim() ? config.title.trim() : DEFAULT_CONFIG.title,
    subtitle: typeof config.subtitle === 'string' && config.subtitle.trim() ? config.subtitle.trim() : DEFAULT_CONFIG.subtitle,
    badge: typeof config.badge === 'string' && config.badge.trim() ? config.badge.trim() : DEFAULT_CONFIG.badge,
    marketingBadge: typeof config.marketingBadge === 'string' && config.marketingBadge.trim() ? config.marketingBadge.trim() : DEFAULT_CONFIG.marketingBadge,
    marketingTitle: typeof config.marketingTitle === 'string' && config.marketingTitle.trim() ? config.marketingTitle.trim() : DEFAULT_CONFIG.marketingTitle,
    marketingSubtitle: typeof config.marketingSubtitle === 'string' && config.marketingSubtitle.trim() ? config.marketingSubtitle.trim() : DEFAULT_CONFIG.marketingSubtitle,
    items: items.map((item, index) => normalizeItem(item, index))
  };
}

function isAdmin(request: NextRequest): boolean {
  const adminPassword = request.headers.get('X-Admin-Password');
  return Boolean(adminPassword && process.env.ADMIN_PASSWORD && adminPassword === process.env.ADMIN_PASSWORD);
}

async function ensureDataFile(): Promise<void> {
  const dataDir = path.dirname(DATA_FILE_PATH);
  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(DATA_FILE_PATH);
  } catch {
    await fs.writeFile(DATA_FILE_PATH, JSON.stringify(DEFAULT_CONFIG, null, 2), 'utf8');
  }
}

async function readConfig(): Promise<ShowcaseConfig> {
  await ensureDataFile();
  const rawFile = await fs.readFile(DATA_FILE_PATH, 'utf8');
  const parsed = JSON.parse(rawFile);
  return normalizeConfig(parsed);
}

async function writeConfig(config: ShowcaseConfig): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE_PATH, JSON.stringify(config, null, 2), 'utf8');
}

function sortByPriority(items: ShowcaseItem[]): ShowcaseItem[] {
  return [...items].sort((a, b) => b.priority - a.priority);
}

export async function GET(request: NextRequest) {
  try {
    const includeAll = request.nextUrl.searchParams.get('all') === 'true';
    const config = await readConfig();
    const sortedItems = sortByPriority(config.items);

    if (includeAll) {
      if (!isAdmin(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      return NextResponse.json({
        ...config,
        items: sortedItems
      });
    }

    return NextResponse.json({
      ...config,
      items: sortedItems.filter((item) => item.isActive)
    });
  } catch (error) {
    console.error('Error fetching homepage showcase config:', error);
    return NextResponse.json({ error: 'Failed to fetch homepage showcase' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const normalized = normalizeConfig(body);

    if (!normalized.title || !normalized.subtitle) {
      return NextResponse.json({ error: 'Title and subtitle are required' }, { status: 400 });
    }

    await writeConfig(normalized);
    return NextResponse.json(normalized);
  } catch (error) {
    console.error('Error saving homepage showcase config:', error);
    return NextResponse.json({ error: 'Failed to save homepage showcase' }, { status: 500 });
  }
}

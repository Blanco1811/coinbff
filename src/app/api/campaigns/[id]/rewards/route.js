import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const REWARDS_DIR = path.join(process.cwd(), 'data', 'rewards');

// Ensure the rewards directory exists
async function ensureRewardsDir() {
  try {
    await fs.access(REWARDS_DIR);
  } catch {
    await fs.mkdir(REWARDS_DIR, { recursive: true });
  }
}

// Get rewards file path for a campaign
function getRewardsFilePath(campaignId) {
  return path.join(REWARDS_DIR, `${campaignId}.json`);
}

// GET - Load campaign rewards
export async function GET(request, { params }) {
  try {
    const resolvedParams = await params;
    const { id: campaignId } = resolvedParams;

    if (!campaignId) {
      return NextResponse.json({ message: 'Campaign ID is required' }, { status: 400 });
    }

    await ensureRewardsDir();
    const filePath = getRewardsFilePath(campaignId);

    try {
      const data = await fs.readFile(filePath, 'utf8');
      const rewards = JSON.parse(data);
      return NextResponse.json({ rewards: rewards.rewards || [] });
    } catch (error) {
      if (error.code === 'ENOENT') {
        // File doesn't exist - return empty rewards array
        return NextResponse.json({ rewards: [] });
      }
      throw error;
    }
  } catch (error) {
    console.error('Error loading campaign rewards:', error);
    return NextResponse.json(
      { message: 'Failed to load rewards', error: error.message },
      { status: 500 }
    );
  }
}

// POST/PUT - Save campaign rewards
export async function POST(request, { params }) {
  try {
    const resolvedParams = await params;
    const { id: campaignId } = resolvedParams;

    if (!campaignId) {
      return NextResponse.json({ message: 'Campaign ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const { rewards } = body;

    if (!Array.isArray(rewards)) {
      return NextResponse.json({ message: 'Rewards must be an array' }, { status: 400 });
    }

    // Validate rewards structure
    for (const reward of rewards) {
      if (!reward.title || !reward.description || !reward.amount) {
        return NextResponse.json(
          { message: 'Each reward must have title, description, and amount' },
          { status: 400 }
        );
      }

      if (typeof reward.amount !== 'string' && typeof reward.amount !== 'number') {
        return NextResponse.json(
          { message: 'Reward amount must be a number' },
          { status: 400 }
        );
      }
    }

    await ensureRewardsDir();
    const filePath = getRewardsFilePath(campaignId);

    // Add metadata to the rewards data
    const rewardsData = {
      campaignId,
      rewards,
      lastUpdated: new Date().toISOString(),
      version: '1.0'
    };

    await fs.writeFile(filePath, JSON.stringify(rewardsData, null, 2), 'utf8');

    return NextResponse.json({
      message: 'Rewards saved successfully',
      rewards: rewardsData.rewards
    });
  } catch (error) {
    console.error('Error saving campaign rewards:', error);
    return NextResponse.json(
      { message: 'Failed to save rewards', error: error.message },
      { status: 500 }
    );
  }
}

// PUT - Update campaign rewards (alias for POST)
export async function PUT(request, { params }) {
  return POST(request, { params });
}

// DELETE - Remove campaign rewards
export async function DELETE(request, { params }) {
  try {
    const resolvedParams = await params;
    const { id: campaignId } = resolvedParams;

    if (!campaignId) {
      return NextResponse.json({ message: 'Campaign ID is required' }, { status: 400 });
    }

    const filePath = getRewardsFilePath(campaignId);

    try {
      await fs.unlink(filePath);
      return NextResponse.json({ message: 'Rewards deleted successfully' });
    } catch (error) {
      if (error.code === 'ENOENT') {
        return NextResponse.json({ message: 'No rewards found to delete' }, { status: 404 });
      }
      throw error;
    }
  } catch (error) {
    console.error('Error deleting campaign rewards:', error);
    return NextResponse.json(
      { message: 'Failed to delete rewards', error: error.message },
      { status: 500 }
    );
  }
}
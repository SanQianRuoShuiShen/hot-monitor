import { NextRequest, NextResponse } from 'next/server';
import { getSnapshotsByDate, getLatestSnapshots } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const platform = searchParams.get('platform') || undefined;

  try {
    if (date) {
      const snapshots = getSnapshotsByDate(date, platform);
      return NextResponse.json({ date, platform, count: snapshots.length, data: snapshots });
    }

    const latest = getLatestSnapshots(platform);
    return NextResponse.json({ count: latest.length, data: latest });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'DB error' },
      { status: 500 }
    );
  }
}

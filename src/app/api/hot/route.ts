import { NextRequest, NextResponse } from 'next/server';
import { fetchAll } from '@/lib/crawlers';
import { saveAllSnapshots } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const platformsParam = searchParams.get('platforms');
  const platforms = platformsParam ? platformsParam.split(',').filter(Boolean) : undefined;

  try {
    const data = await fetchAll(platforms);

    try {
      saveAllSnapshots(data);
    } catch (err) {
      console.error('Failed to save snapshots:', err);
    }

    return NextResponse.json({
      data,
      updateTime: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

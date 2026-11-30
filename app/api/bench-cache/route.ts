import { NextRequest, NextResponse } from 'next/server';
import { getDrawRepository } from '@/lib/db';

export const dynamic = 'force-dynamic';

const MAX_PROVINCE_LENGTH = 64;

export async function GET(req: NextRequest): Promise<NextResponse> {
  const mode = req.nextUrl.searchParams.get('mode')?.trim() ?? 'province';
  const province = req.nextUrl.searchParams.get('province')?.trim() ?? 'TP.HCM';

  if (mode !== 'province' && mode !== 'all') {
    return NextResponse.json(
      { ok: false, error: 'Invalid mode. Expected "province" or "all".' },
      { status: 400 },
    );
  }

  if (mode === 'province' && (!province || province.length > MAX_PROVINCE_LENGTH)) {
    return NextResponse.json(
      { ok: false, error: 'Invalid province parameter.' },
      { status: 400 },
    );
  }

  const repo = getDrawRepository();
  const startedAt = performance.now();

  try {
    const rows =
      mode === 'province'
        ? await repo.query({ province })
        : await repo.getAll();
    const durationMs = Number((performance.now() - startedAt).toFixed(2));

    return NextResponse.json({
      ok: true,
      mode,
      province: mode === 'province' ? province : 'ALL',
      rows: rows.length,
      durationMs,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to read cached draws.';
    return NextResponse.json(
      { ok: false, error: message.slice(0, 200) },
      { status: 500 },
    );
  }
}

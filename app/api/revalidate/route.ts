import { createHash, timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { DRAWS_CACHE_TAG } from '@/lib/db';

function sha256Digest(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

function secretsMatch(provided: string, expected: string): boolean {
  return timingSafeEqual(sha256Digest(provided), sha256Digest(expected));
}

async function extractProvidedSecret(req: NextRequest): Promise<string | null> {
  const authHeader = req.headers.get('authorization')?.trim();
  if (authHeader && /^Bearer\s+/i.test(authHeader)) {
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (token) return token;
  }

  const headerSecret = req.headers.get('x-revalidate-secret')?.trim();
  if (headerSecret) {
    return headerSecret;
  }

  try {
    const body: unknown = await req.json();
    if (
      body &&
      typeof body === 'object' &&
      'secret' in body &&
      typeof (body as { secret: unknown }).secret === 'string'
    ) {
      const bodySecret = (body as { secret: string }).secret.trim();
      if (bodySecret) return bodySecret;
    }
  } catch {
    // Empty or non-JSON body is allowed when credentials are sent via headers.
  }

  return null;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const expectedSecret = process.env.REVALIDATE_SECRET?.trim() ?? '';
  if (!expectedSecret) {
    return NextResponse.json(
      { ok: false, error: 'Cache revalidation is not configured.' },
      { status: 503 },
    );
  }

  const providedSecret = await extractProvidedSecret(req);
  if (!providedSecret || !secretsMatch(providedSecret, expectedSecret)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized.' },
      { status: 401 },
    );
  }

  revalidateTag(DRAWS_CACHE_TAG);

  return NextResponse.json({
    ok: true,
    revalidated: true,
    tag: DRAWS_CACHE_TAG,
    timestamp: new Date().toISOString(),
  });
}

import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const ALLOWED_WRITE_ACTIONS = new Set([
  'createSeminar',
  'updateSeminar',
  'deleteSeminar',
  'createCategory',
  'updateCategory',
  'deleteCategory',
]);

function safeComparePassword(input: unknown, expected: string): boolean {
  if (typeof input !== 'string' || !input) {
    return false;
  }
  const inputBuf = Buffer.from(input, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (inputBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(inputBuf, expectedBuf);
}

async function parseGasResponse(res: Response) {
  const rawText = await res.text();
  try {
    return JSON.parse(rawText);
  } catch {
    throw new Error(
      `Apps Script returned non-JSON response (status ${res.status}): ${rawText.slice(0, 200)}`
    );
  }
}

export async function GET() {
  const gasUrl = process.env.GAS_WEB_APP_URL;
  if (!gasUrl) {
    return NextResponse.json(
      { ok: false, error: 'GAS_WEB_APP_URL is not configured' },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(gasUrl, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });

    const data = await parseGasResponse(res);
    if (!res.ok || data?.ok === false) {
      return NextResponse.json(
        { ok: false, error: data?.error || `Apps Script error (${res.status})` },
        { status: 502, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return NextResponse.json(data, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('GET /api/seminars failed:', err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to fetch from Apps Script' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    const rawBody = await request.text();
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON request body' },
      { status: 400 }
    );
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return NextResponse.json(
      { ok: false, error: 'ADMIN_PASSWORD is not configured' },
      { status: 500 }
    );
  }

  if (!safeComparePassword(body.adminPassword, adminPassword)) {
    return NextResponse.json(
      { ok: false, error: '管理者パスワードが正しくありません' },
      { status: 401 }
    );
  }

  const action = body.action;
  if (action === 'verifyAuth') {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  if (typeof action !== 'string' || !ALLOWED_WRITE_ACTIONS.has(action)) {
    return NextResponse.json(
      { ok: false, error: 'Invalid or unsupported action' },
      { status: 400 }
    );
  }

  const gasUrl = process.env.GAS_WEB_APP_URL;
  const gasToken = process.env.GAS_TOKEN;
  if (!gasUrl || !gasToken) {
    return NextResponse.json(
      { ok: false, error: 'GAS_WEB_APP_URL or GAS_TOKEN is not configured' },
      { status: 500 }
    );
  }

  // adminPassword を取り除き、GAS_TOKEN を付与して転送
  const { adminPassword: _omitPassword, ...restPayload } = body;
  const gasPayload = {
    ...restPayload,
    token: gasToken,
  };

  try {
    const res = await fetch(gasUrl, {
      method: 'POST',
      redirect: 'follow',
      cache: 'no-store',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(gasPayload),
    });

    const data = await parseGasResponse(res);
    if (!res.ok || data?.ok === false) {
      return NextResponse.json(
        { ok: false, error: data?.error || `Apps Script error (${res.status})` },
        { status: 400 }
      );
    }

    return NextResponse.json(data, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    console.error('POST /api/seminars failed:', err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to post to Apps Script' },
      { status: 502 }
    );
  }
}

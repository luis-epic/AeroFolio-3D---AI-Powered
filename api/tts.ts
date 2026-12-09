import { ttsService } from '../server/container.ts';

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') ?? 'unknown';
}

function jsonResponse(
  body: unknown,
  status: number,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
  });
}

/**
 * Serverless Web-Standard Fetch adapter for `/api/tts` (delegates to shared TtsService).
 */
export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405, { Allow: 'POST' });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400);
  }

  const result = await ttsService.synthesize(body, getClientIp(request));
  if (!result.ok) {
    const headers: Record<string, string> = {};
    if (result.retryAfter) headers['Retry-After'] = String(result.retryAfter);
    return jsonResponse({ error: result.error }, result.status, headers);
  }

  return new Response(new Uint8Array(result.audio), {
    status: result.status,
    headers: {
      'Content-Type': result.contentType,
      'Cache-Control': 'private, max-age=600',
    },
  });
}

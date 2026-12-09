import { chatService } from '../server/container.ts';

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
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

/**
 * Serverless Web-Standard Fetch adapter for `/api/chat` (delegates to shared ChatService).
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

  const result = await chatService.execute(body, getClientIp(request));
  if (!result.ok) {
    const headers: Record<string, string> = {};
    if (result.retryAfter) headers['Retry-After'] = String(result.retryAfter);
    return jsonResponse({ error: result.error }, result.status, headers);
  }

  return jsonResponse({ text: result.text }, result.status);
}

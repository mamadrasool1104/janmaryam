// Small response/request helpers shared by the /api functions.

export class HttpError extends Error {
    constructor(status, code, message) {
        super(message || code);
        this.status = status;
        this.code = code;
    }
}

export function json(body, status = 200, extraHeaders) {
    return new Response(JSON.stringify(body), {
        status,
        headers: Object.assign({
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff'
        }, extraHeaders || {})
    });
}

export function errorResponse(err) {
    if (err instanceof HttpError) {
        return json({ ok: false, error: err.code }, err.status);
    }
    console.error('unhandled api error', err && (err.stack || err.message || err));
    return json({ ok: false, error: 'server_error' }, 500);
}

// Reads a JSON body with a hard size cap. Never trusts Content-Length alone.
export async function readJson(request, maxBytes) {
    const declared = Number(request.headers.get('Content-Length') || 0);
    if (declared > maxBytes) throw new HttpError(413, 'payload_too_large');
    const text = await request.text();
    if (new TextEncoder().encode(text).length > maxBytes) throw new HttpError(413, 'payload_too_large');
    try {
        return JSON.parse(text);
    } catch (e) {
        throw new HttpError(400, 'invalid_json');
    }
}

export function requireDb(env) {
    if (!env || !env.DB || typeof env.DB.prepare !== 'function') {
        // Binding missing in Pages settings. Fail closed; the client keeps its local copy.
        throw new HttpError(503, 'db_not_bound');
    }
    return env.DB;
}

export function methodNotAllowed(allowed) {
    return json({ ok: false, error: 'method_not_allowed' }, 405, { Allow: allowed.join(', ') });
}

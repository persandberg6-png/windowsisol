import {
  CloudflareEnvLike,
  handleAdminGet,
  handleAdminPost,
  handleSuggestionsDelete,
  handleSuggestionsGet,
  handleSuggestionsPatch,
  handleSuggestionsPost,
  jsonResponse,
} from './utils/d1Backend.ts';

export interface AssetsFetcherLike {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}

export interface WorkerEnv extends CloudflareEnvLike {
  ASSETS?: AssetsFetcherLike;
}

function methodNotAllowed(allowed: string): Response {
  return new Response(JSON.stringify({ error: 'Metoden stöds inte.' }), {
    status: 405,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      Allow: allowed,
    },
  });
}

export async function handleWorkerFetch(
  request: Request,
  env: WorkerEnv
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;
  const method = request.method.toUpperCase();

  if (path === '/api/suggestions') {
    switch (method) {
      case 'GET':
        return handleSuggestionsGet(request, env);
      case 'POST':
        return handleSuggestionsPost(request, env);
      case 'PATCH':
        return handleSuggestionsPatch(request, env);
      case 'DELETE':
        return handleSuggestionsDelete(request, env);
      case 'OPTIONS':
        return new Response(null, {
          status: 204,
          headers: { Allow: 'GET, POST, PATCH, DELETE, OPTIONS' },
        });
      default:
        return methodNotAllowed('GET, POST, PATCH, DELETE, OPTIONS');
    }
  }

  if (path === '/api/admin') {
    switch (method) {
      case 'GET':
        return handleAdminGet(request, env);
      case 'POST':
        return handleAdminPost(request, env);
      case 'OPTIONS':
        return new Response(null, {
          status: 204,
          headers: { Allow: 'GET, POST, OPTIONS' },
        });
      default:
        return methodNotAllowed('GET, POST, OPTIONS');
    }
  }

  if (path.startsWith('/api/')) {
    return jsonResponse({ error: 'API-slutpunkten hittades inte.' }, 404);
  }

  if (env.ASSETS) {
    return env.ASSETS.fetch(request);
  }

  return new Response('Static assets binding (ASSETS) is not configured.', { status: 404 });
}

export default {
  fetch: handleWorkerFetch,
};

import {
  CloudflareEnvLike,
  handleSuggestionsDelete,
  handleSuggestionsGet,
  handleSuggestionsPatch,
  handleSuggestionsPost,
} from '../../src/utils/d1Backend.ts';

interface PagesContext {
  request: Request;
  env: CloudflareEnvLike;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  return handleSuggestionsGet(context.request, context.env);
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  return handleSuggestionsPost(context.request, context.env);
}

export async function onRequestPatch(context: PagesContext): Promise<Response> {
  return handleSuggestionsPatch(context.request, context.env);
}

export async function onRequestDelete(context: PagesContext): Promise<Response> {
  return handleSuggestionsDelete(context.request, context.env);
}

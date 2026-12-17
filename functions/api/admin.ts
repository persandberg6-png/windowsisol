import { CloudflareEnvLike, handleAdminGet, handleAdminPost } from '../../src/utils/d1Backend.ts';

interface PagesContext {
  request: Request;
  env: CloudflareEnvLike;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  return handleAdminGet(context.request, context.env);
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  return handleAdminPost(context.request, context.env);
}

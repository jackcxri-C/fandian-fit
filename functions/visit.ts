import type { D1Database } from '@cloudflare/workers-types';
import handler from '../analytics/worker';

interface Env {
  DB: D1Database;
}

export const onRequestPost = (context: { request: Request; env: Env }) =>
  handler.fetch(context.request, context.env);

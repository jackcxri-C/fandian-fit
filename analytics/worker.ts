import type { D1Database } from '@cloudflare/workers-types';

interface Env {
  DB: D1Database;
}

const allowedSites: Record<string, string> = {
  'https://fandian-fit.pages.dev': 'Cloudflare Pages',
  'https://xghqqde.github.io': 'GitHub Pages',
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method !== 'POST' || url.pathname !== '/visit') {
      return new Response('Not found', { status: 404 });
    }

    const origin = request.headers.get('Origin') ?? '';
    const site = allowedSites[origin];
    if (!site) return new Response(null, { status: 403 });

    const path = url.searchParams.get('path') ?? '/';
    if (
      path.length > 160 ||
      !path.startsWith('/') ||
      (site === 'GitHub Pages' && !path.startsWith('/fandian-fit'))
    ) {
      return new Response(null, { status: 400 });
    }

    const day = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
    await env.DB.prepare(
      'INSERT INTO pageviews (day, site, path, views) VALUES (?, ?, ?, 1) ON CONFLICT(day, site, path) DO UPDATE SET views = views + 1',
    )
      .bind(day, site, path)
      .run();

    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Cache-Control': 'no-store',
      },
    });
  },
};

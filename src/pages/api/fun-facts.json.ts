import type { APIRoute } from 'astro';
import { buildFunFactsPayload } from '../../lib/fun-facts';

export const GET: APIRoute = () => {
  return new Response(JSON.stringify(buildFunFactsPayload()), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};

import fs from 'node:fs';
import type { APIRoute } from 'astro';
import { getRawConfJsonPath } from '../../lib/conferences';

export const GET: APIRoute = () => {
  const raw = fs.readFileSync(getRawConfJsonPath(), 'utf8');
  return new Response(raw, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};

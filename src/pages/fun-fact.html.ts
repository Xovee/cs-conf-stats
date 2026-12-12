import type { APIRoute } from 'astro';
import { SITE_URL } from '../lib/conferences';

export const GET: APIRoute = () => {
  const target = '/fun-facts/';
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex">
  <meta http-equiv="refresh" content="0; url=${target}">
  <link rel="canonical" href="${SITE_URL}${target}">
  <title>Fun Facts | CS Conf Stats</title>
</head>
<body>
  <p>Fun Facts has moved to <a href="${target}">${target}</a>.</p>
</body>
</html>
`;
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
};

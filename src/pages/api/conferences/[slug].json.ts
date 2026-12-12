import type { APIRoute, GetStaticPaths } from 'astro';
import { getAllConferenceDetails } from '../../../lib/conferences';

export const getStaticPaths: GetStaticPaths = () => {
  return getAllConferenceDetails().map((conference) => ({
    params: { slug: conference.slug },
    props: { conference },
  }));
};

export const GET: APIRoute = ({ props }) => {
  return new Response(JSON.stringify(props.conference), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};

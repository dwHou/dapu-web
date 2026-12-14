import type { APIRoute } from 'astro';
import template from '../../assets/dapu-concept.svg?raw';
import { messages } from '../../i18n';
import { conceptRoutes, renderConceptArtwork } from '../../lib/concept-artwork.mjs';

export const prerender = true;
export function getStaticPaths() {
  return conceptRoutes().map(({ locale }) => ({ params: { locale }, props: { locale } }));
}

export const GET: APIRoute = ({ props }) => new Response(
  renderConceptArtwork(template, messages(props.locale).conceptArtwork),
  { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'X-Content-Type-Options': 'nosniff' } },
);

import type { APIRoute } from 'astro';
import template from '../../assets/dapu-concept.svg?raw';
import { messages } from '../../i18n';
import { conceptStepRoutes, renderConceptArtwork } from '../../lib/concept-artwork.mjs';

export const prerender = true;
export function getStaticPaths() {
  return conceptStepRoutes().map(({ locale, step }) => ({ params: { locale, step: String(step) }, props: { locale, step } }));
}

export const GET: APIRoute = ({ props }) => new Response(
  renderConceptArtwork(template, messages(props.locale).conceptArtwork, props.step),
  { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'X-Content-Type-Options': 'nosniff' } },
);

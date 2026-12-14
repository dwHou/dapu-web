import type { APIRoute } from 'astro';
import { messages } from '../../i18n';
import { renderVscodeScene, vscodeRoutes } from '../../lib/vscode-artwork.mjs';

export const prerender = true;
export function getStaticPaths() {
  return vscodeRoutes().map(({ locale, scene }) => ({ params: { locale, scene }, props: { locale, scene } }));
}

export const GET: APIRoute = ({ props }) => new Response(
  renderVscodeScene(props.scene, messages(props.locale).vscodeArtwork),
  { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'X-Content-Type-Options': 'nosniff' } },
);

/** Only public deployment settings cross the environment-to-build boundary. */
export function deploymentConfig(environment) {
  const site = environment.SITE_URL ?? 'https://dwhou.github.io';
  const base = environment.BASE_PATH ?? '/dapu-web/';
  if (typeof site !== 'string' || site.length > 2048) {
    throw new Error('SITE_URL must be a public HTTPS origin.');
  }
  let url;
  try {
    url = new URL(site);
  } catch {
    throw new Error('SITE_URL must be a public HTTPS origin.');
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('SITE_URL must be an HTTPS origin without credentials, path, query or fragment.');
  }
  if (typeof base !== 'string' || base.length > 200 || !/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(base)) {
    throw new Error('BASE_PATH must be / or a slash-delimited path such as /dapu/.');
  }
  return { site: url.origin, base };
}

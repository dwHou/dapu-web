export const defaultLocale = 'en';

// Add a complete JSON file and one entry here to publish another language.
export const locales = Object.freeze([
  { code: 'en', prefix: '', name: 'English', short: 'EN', htmlLang: 'en', ogLocale: 'en_US', direction: 'ltr' },
  { code: 'zh', prefix: 'zh', name: '简体中文', short: '中文', htmlLang: 'zh-CN', ogLocale: 'zh_CN', direction: 'ltr' },
]);

export const pageRoutes = Object.freeze({
  home: '', learn: 'learn/', docs: 'docs/', community: 'community/', avatar: 'cases/avatarforever/',
});

export function validateRegistry(entries = locales) {
  if (!Array.isArray(entries) || entries.length < 1 || entries.length > 50) throw new Error('Invalid locale registry');
  const codes = new Set();
  const prefixes = new Set();
  for (const entry of entries) {
    if (!entry || !/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(entry.code)
      || typeof entry.prefix !== 'string'
      || (entry.code === defaultLocale ? entry.prefix !== '' : !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/.test(entry.prefix))
      || !['ltr', 'rtl'].includes(entry.direction)
      || typeof entry.htmlLang !== 'string' || !/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(entry.htmlLang)
      || typeof entry.ogLocale !== 'string' || !/^[a-z]{2,3}_[A-Z]{2}$/.test(entry.ogLocale)
      || ![entry.name, entry.short].every(value => typeof value === 'string' && value.trim() && value.length <= 80)
      || codes.has(entry.code) || prefixes.has(entry.prefix)) throw new Error('Invalid or duplicate locale entry');
    codes.add(entry.code);
    prefixes.add(entry.prefix);
  }
  if (!codes.has(defaultLocale)) throw new Error('Missing default locale');
  return entries;
}

export function localeInfo(code) {
  const info = locales.find(locale => locale.code === code);
  if (!info) throw new Error('Unsupported locale');
  return info;
}

export function localizedPath(code, page = 'home', base = '/dapu-web/') {
  const locale = localeInfo(code);
  if (!Object.hasOwn(pageRoutes, page)) throw new Error('Unknown page');
  if (typeof base !== 'string' || base.length > 200 || !/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(base)) throw new Error('Invalid base path');
  return `${base}${locale.prefix ? `${locale.prefix}/` : ''}${pageRoutes[page]}`;
}

export function localizedRoutes(entries = locales) {
  validateRegistry(entries);
  return entries.flatMap(locale => Object.entries(pageRoutes).map(([page, route]) => ({
    page, locale: locale.code, path: `${locale.prefix ? `${locale.prefix}/` : ''}${route}`.replace(/\/$/, ''),
  })));
}

validateRegistry();

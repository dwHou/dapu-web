export const repository = 'https://github.com/dwHou/dapu';
export const sourceDocument = (filename: string) => `${repository}/blob/main/docs/${filename}`;
export const sitePath = (path = '') => `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}${path.replace(/^\//, '')}`;
export { localizedPath } from '../i18n/locales.mjs';

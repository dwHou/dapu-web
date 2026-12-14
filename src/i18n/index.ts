import english from './messages/en.json';
import { localeInfo } from './locales.mjs';

export type Messages = typeof english;
export type Page = 'home' | 'learn' | 'docs' | 'community' | 'avatar';
const files = import.meta.glob('./messages/*.json', { eager: true, import: 'default' });

export function messages(code: string): Messages {
  localeInfo(code);
  const content = files[`./messages/${code}.json`];
  if (!content) throw new Error('Missing registered locale messages');
  return content as Messages;
}

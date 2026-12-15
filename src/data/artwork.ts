import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { url } from '../lib/url';

// These generated files have stable public paths for direct links. Give
// browsers a fresh cache key whenever the bytes of a drawing change.
function versioned(path: string) {
  const hash = createHash('sha256').update(readFileSync('public' + path)).digest('hex');
  return url(path) + '?v=' + hash.slice(0,12);
}

export const artwork = {
  mark: versioned('/favicon.svg'),
  icon: versioned('/tab-icon.svg'),
  dark: versioned('/media/pine.webp'),
  light: versioned('/media/pine-day.webp'),
  text: versioned('/media/pine.txt'),
  preview: versioned('/og.png'),
};

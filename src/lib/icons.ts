import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { ResolvedIcon } from '@/types/site';

const DEFAULT_ICON_NAME = 'globe';
const LUCIDE_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EXTERNAL_SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i;

const require = createRequire(import.meta.url);
const lucideIconsDir = path.join(
  path.dirname(require.resolve('lucide-static/package.json')),
  'icons',
);

let lucideIconFilesCache: Set<string> | null = null;
const lucideSvgCache = new Map<string, string>();
const publicDirEntriesCache = new Map<string, Set<string>>();

export const GITHUB_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`;

function getLucideIconFiles(): Set<string> {
  if (!lucideIconFilesCache) {
    lucideIconFilesCache = new Set(fs.readdirSync(lucideIconsDir));
  }
  return lucideIconFilesCache;
}

function getDirEntriesCaseSensitive(dirPath: string): Set<string> | null {
  const cached = publicDirEntriesCache.get(dirPath);
  if (cached) return cached;

  try {
    const entries = new Set(fs.readdirSync(dirPath));
    publicDirEntriesCache.set(dirPath, entries);
    return entries;
  } catch {
    return null;
  }
}

export function normalizeSvgMarkup(rawSvg: string): string {
  const stripped = rawSvg
    .replace(/^\uFEFF/, '')
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();

  if (!/^<svg\b/i.test(stripped) || !/<\/svg>$/i.test(stripped)) {
    throw new Error('SVG file must contain a root <svg> element.');
  }

  if (/<script\b/i.test(stripped)) {
    throw new Error('SVG file must not contain <script> elements.');
  }

  return stripped.replace(/^<svg\b([^>]*)>/i, (_match, rawAttrs: string) => {
    let attrs = rawAttrs;
    const hasViewBox = /\bviewBox\s*=/i.test(attrs);
    if (hasViewBox) {
      attrs = attrs
        .replace(/\s+\bwidth\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
        .replace(/\s+\bheight\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
    }
    if (!/\baria-hidden\s*=/i.test(attrs)) {
      attrs += ' aria-hidden="true"';
    }
    if (!/\bfocusable\s*=/i.test(attrs)) {
      attrs += ' focusable="false"';
    }
    return `<svg${attrs}>`;
  });
}

export function loadLucideIcon(name: string): string {
  const cached = lucideSvgCache.get(name);
  if (cached) return cached;

  if (!LUCIDE_NAME_RE.test(name)) {
    throw new Error(`Invalid Lucide icon identifier "${name}".`);
  }

  const filename = `${name}.svg`;
  if (!getLucideIconFiles().has(filename)) {
    throw new Error(`Lucide icon "${name}" does not exist in lucide-static.`);
  }

  const rawSvg = fs.readFileSync(path.join(lucideIconsDir, filename), 'utf8');
  const normalized = normalizeSvgMarkup(rawSvg);
  lucideSvgCache.set(name, normalized);
  return normalized;
}

function resolveLocalPublicFileCaseSensitive(assetPath: string): string | null {
  if (
    assetPath.includes('\\') ||
    assetPath.includes('?') ||
    assetPath.includes('#') ||
    assetPath.includes('\0')
  ) {
    return null;
  }

  const segments = assetPath.slice(1).split('/');
  if (segments.length === 0) return null;

  for (const segment of segments) {
    if (segment.length === 0 || segment === '.' || segment === '..') {
      return null;
    }
  }

  const publicRoot = path.resolve(process.cwd(), 'public');
  let current = publicRoot;

  for (const segment of segments) {
    const entries = getDirEntriesCaseSensitive(current);
    if (!entries || !entries.has(segment)) {
      return null;
    }
    current = path.join(current, segment);
  }

  const relative = path.relative(publicRoot, current);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    return null;
  }

  try {
    if (!fs.statSync(current).isFile()) {
      return null;
    }
  } catch {
    return null;
  }

  return current;
}

function getFallbackIcon(): ResolvedIcon {
  return {
    type: 'lucide',
    name: DEFAULT_ICON_NAME,
    svg: loadLucideIcon(DEFAULT_ICON_NAME),
  };
}

export function resolveSiteIcon(
  rawIcon: unknown,
  nodePath: string,
  errors: string[],
): ResolvedIcon {
  if (rawIcon === undefined) {
    return getFallbackIcon();
  }

  if (typeof rawIcon !== 'string') {
    errors.push(`${nodePath}.site.icon must be a string when provided.`);
    return getFallbackIcon();
  }

  if (rawIcon.trim().length === 0) {
    return getFallbackIcon();
  }

  if (rawIcon !== rawIcon.trim()) {
    errors.push(
      `${nodePath}.site.icon must not have leading or trailing whitespace ("${rawIcon}").`,
    );
    return getFallbackIcon();
  }

  if (
    /^https?:\/\//i.test(rawIcon) ||
    rawIcon.startsWith('//') ||
    EXTERNAL_SCHEME_RE.test(rawIcon)
  ) {
    errors.push(
      `${nodePath}.site.icon cannot use an external URL or URI scheme ("${rawIcon}").`,
    );
    return getFallbackIcon();
  }

  if (rawIcon.startsWith('/')) {
    const filePath = resolveLocalPublicFileCaseSensitive(rawIcon);
    if (!filePath) {
      errors.push(
        `${nodePath}.site.icon local asset "${rawIcon}" does not exist under public/ (case-sensitive).`,
      );
      return getFallbackIcon();
    }

    if (rawIcon.toLowerCase().endsWith('.svg')) {
      try {
        const rawSvg = fs.readFileSync(filePath, 'utf8');
        const svg = normalizeSvgMarkup(rawSvg);
        return {
          type: 'custom',
          src: rawIcon,
          svg,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        errors.push(
          `${nodePath}.site.icon local SVG "${rawIcon}" is invalid: ${message}`,
        );
        return getFallbackIcon();
      }
    }

    return {
      type: 'custom',
      src: rawIcon,
    };
  }

  try {
    const svg = loadLucideIcon(rawIcon);
    return {
      type: 'lucide',
      name: rawIcon,
      svg,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    errors.push(`${nodePath}.site.icon: ${message}`);
    return getFallbackIcon();
  }
}

export function scopeSvgIds(svg: string, prefix: string): string {
  const idRegex = /\bid\s*=\s*(["'])([^"']+)\1/g;
  const ids = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = idRegex.exec(svg)) !== null) {
    ids.add(match[2]);
  }

  if (ids.size === 0) return svg;

  let scoped = svg;
  for (const id of ids) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const replacement = `${prefix}-${id}`;
    scoped = scoped
      .replace(
        new RegExp(`\\bid\\s*=\\s*(["'])${escaped}\\1`, 'g'),
        `id=$1${replacement}$1`,
      )
      .replace(
        new RegExp(`url\\(\\s*(["']?)#${escaped}\\1\\s*\\)`, 'g'),
        `url(#${replacement})`,
      )
      .replace(
        new RegExp(
          `\\b((?:xlink:)?href)\\s*=\\s*(["'])#${escaped}\\2`,
          'g',
        ),
        `$1=$2#${replacement}$2`,
      );
  }
  return scoped;
}

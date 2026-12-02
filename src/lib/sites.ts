import rawSites from '@/data/sites.json';
import { resolveSiteIcon } from '@/lib/icons';
import type {
  CategoryGroup,
  ClientDirectoryPayload,
  ClientSiteIndex,
  ClientTreeNode,
  DirectoryData,
  DirectorySite,
  ResolvedTreeNode,
  Site,
  SiteStatus,
} from '@/types/site';

const VALID_STATUSES = new Set<SiteStatus>([
  'active',
  'development',
  'archived',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeSiteUrl(
  rawUrl: string,
): { normalized: string; displayDomain: string } | null {
  if (rawUrl.length === 0 || rawUrl !== rawUrl.trim()) {
    return null;
  }
  if (!rawUrl.startsWith('https://')) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' || parsed.hostname.length === 0) {
    return null;
  }

  const displayDomain = `${parsed.host}${parsed.pathname === '/' ? '' : parsed.pathname}${parsed.search}${parsed.hash}`;

  return {
    normalized: parsed.href,
    displayDomain,
  };
}

function isValidGithubUrl(rawUrl: string): boolean {
  if (rawUrl.length === 0 || rawUrl !== rawUrl.trim()) {
    return false;
  }
  if (!rawUrl.startsWith('https://')) {
    return false;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }

  if (
    parsed.protocol !== 'https:' ||
    parsed.hostname.toLowerCase() !== 'github.com'
  ) {
    return false;
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  return segments.length >= 2;
}

export function loadDirectoryData(): DirectoryData {
  const input: unknown = rawSites;

  if (!Array.isArray(input)) {
    throw new Error('Invalid src/data/sites.json: root value must be an array.');
  }

  const errors: string[] = [];
  const sites: DirectorySite[] = [];
  const seenUrls = new Map<string, string>();
  const seenCategories = new Map<string, string>();

  function parseNodes(
    nodes: unknown[],
    pathPrefix: string,
    idPrefix: string,
    ancestorLabels: string[],
  ): ResolvedTreeNode[] {
    const result: ResolvedTreeNode[] = [];

    nodes.forEach((rawNode, index) => {
      const nodePath = `${pathPrefix}[${index}]`;
      const nodeId = idPrefix ? `${idPrefix}-${index}` : `node-${index}`;

      if (!isPlainObject(rawNode)) {
        errors.push(`${nodePath} must be an object.`);
        return;
      }

      const rawLabel = rawNode.label;
      const hasValidLabel =
        typeof rawLabel === 'string' && rawLabel.trim().length > 0;
      if (!hasValidLabel) {
        errors.push(`${nodePath}.label is required and must be a non-empty string.`);
      }
      const label = hasValidLabel ? rawLabel : '';

      const rawChildren = rawNode.children;
      if (rawChildren !== undefined && !Array.isArray(rawChildren)) {
        errors.push(`${nodePath}.children must be an array when provided.`);
      }
      const childArray = Array.isArray(rawChildren) ? rawChildren : undefined;

      const hasSiteKey = rawNode.site !== undefined;
      if (!hasSiteKey) {
        if (!childArray || childArray.length === 0) {
          errors.push(
            `${nodePath} is a group-only node (no "site") and must have at least one child in "children".`,
          );
        }
      }

      let directorySite: DirectorySite | undefined;
      if (hasSiteKey) {
        if (!isPlainObject(rawNode.site)) {
          errors.push(`${nodePath}.site must be an object.`);
        } else {
          const s = rawNode.site;

          const name = s.name;
          if (typeof name !== 'string' || name.trim().length === 0) {
            errors.push(
              `${nodePath}.site.name is required and must be a non-empty string.`,
            );
          }

          const description = s.description;
          if (
            typeof description !== 'string' ||
            description.trim().length === 0
          ) {
            errors.push(
              `${nodePath}.site.description is required and must be a non-empty string.`,
            );
          }

          const category = s.category;
          if (typeof category !== 'string' || category.trim().length === 0) {
            errors.push(
              `${nodePath}.site.category is required and must be a non-empty string.`,
            );
          } else if (category !== category.trim()) {
            errors.push(
              `${nodePath}.site.category must not contain leading or trailing whitespace ("${category}").`,
            );
          } else if (category.toLowerCase() === 'all') {
            errors.push(
              `${nodePath}.site.category cannot use reserved name "${category}".`,
            );
          } else {
            const lowerCat = category.toLowerCase();
            const existingCat = seenCategories.get(lowerCat);
            if (existingCat && existingCat !== category) {
              errors.push(
                `${nodePath}.site.category "${category}" duplicates "${existingCat}" with different casing.`,
              );
            } else if (!existingCat) {
              seenCategories.set(lowerCat, category);
            }
          }

          const status = s.status;
          if (
            typeof status !== 'string' ||
            !VALID_STATUSES.has(status as SiteStatus)
          ) {
            errors.push(
              `${nodePath}.site.status must be one of "active", "development", or "archived".`,
            );
          }

          const url = s.url;
          let displayDomain = '';
          if (typeof url !== 'string') {
            errors.push(
              `${nodePath}.site.url is required and must be a valid https:// URL.`,
            );
          } else {
            const normalizedUrl = normalizeSiteUrl(url);
            if (!normalizedUrl) {
              errors.push(
                `${nodePath}.site.url "${url}" must be a valid https:// URL without leading/trailing whitespace.`,
              );
            } else {
              displayDomain = normalizedUrl.displayDomain;
              const duplicateAt = seenUrls.get(normalizedUrl.normalized);
              if (duplicateAt) {
                errors.push(
                  `${nodePath}.site.url "${url}" duplicates ${duplicateAt} after normalization ("${normalizedUrl.normalized}").`,
                );
              } else {
                seenUrls.set(normalizedUrl.normalized, nodePath);
              }
            }
          }

          const githubUrl = s.githubUrl;
          if (githubUrl !== undefined) {
            if (typeof githubUrl !== 'string' || !isValidGithubUrl(githubUrl)) {
              errors.push(
                `${nodePath}.site.githubUrl must be a valid https://github.com/<owner>/<repo> URL.`,
              );
            }
          }

          const resolvedIcon = resolveSiteIcon(s.icon, nodePath, errors);

          if (
            typeof name === 'string' &&
            typeof url === 'string' &&
            typeof description === 'string' &&
            typeof category === 'string' &&
            typeof status === 'string' &&
            VALID_STATUSES.has(status as SiteStatus)
          ) {
            const parsedSite: Site = {
              name,
              url,
              description,
              category,
              status: status as SiteStatus,
              ...(typeof s.icon === 'string' ? { icon: s.icon } : {}),
              ...(typeof githubUrl === 'string' ? { githubUrl } : {}),
            };

            const searchText = [
              parsedSite.name,
              parsedSite.description,
              parsedSite.url,
              displayDomain,
              parsedSite.category,
              label,
              ...ancestorLabels,
            ]
              .join('\n')
              .toLowerCase();

            directorySite = {
              id: nodeId,
              nodeLabel: label,
              ancestorLabels: [...ancestorLabels],
              displayDomain,
              searchText,
              site: parsedSite,
              resolvedIcon,
            };
            sites.push(directorySite);
          }
        }
      }

      const nextAncestors = hasValidLabel
        ? [...ancestorLabels, label]
        : [...ancestorLabels];
      const children = childArray
        ? parseNodes(
            childArray,
            `${nodePath}.children`,
            nodeId,
            nextAncestors,
          )
        : [];

      result.push({
        id: nodeId,
        label,
        ancestorLabels: [...ancestorLabels],
        ...(directorySite ? { site: directorySite } : {}),
        children,
      });
    });

    return result;
  }

  const tree = parseNodes(input, 'sites', '', []);

  if (errors.length > 0) {
    throw new Error(
      `Invalid src/data/sites.json:\n${errors.map((e) => `- ${e}`).join('\n')}`,
    );
  }

  const categories: string[] = [];
  const categoryMap = new Map<string, DirectorySite[]>();

  for (const item of sites) {
    const cat = item.site.category;
    let list = categoryMap.get(cat);
    if (!list) {
      categories.push(cat);
      list = [];
      categoryMap.set(cat, list);
    }
    list.push(item);
  }

  const groupedSites: CategoryGroup[] = categories.map((category) => ({
    category,
    sites: categoryMap.get(category) ?? [],
  }));

  return {
    tree,
    sites,
    categories,
    groupedSites,
  };
}

function toClientTreeNodes(nodes: ResolvedTreeNode[]): ClientTreeNode[] {
  return nodes.map((node) => ({
    id: node.id,
    label: node.label,
    hasSite: Boolean(node.site),
    children: toClientTreeNodes(node.children),
  }));
}

export function toClientPayload(data: DirectoryData): ClientDirectoryPayload {
  const sitesIndex: Record<string, ClientSiteIndex> = {};
  for (const item of data.sites) {
    sitesIndex[item.id] = {
      id: item.id,
      category: item.site.category,
      status: item.site.status,
      searchText: item.searchText,
    };
  }

  return {
    totalSites: data.sites.length,
    categories: data.categories,
    sites: sitesIndex,
    tree: toClientTreeNodes(data.tree),
  };
}

export function serializeJsonForHtml(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

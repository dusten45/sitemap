import type {
  ClientDirectoryPayload,
  ClientTreeNode,
  SiteStatus,
} from '@/types/site';

type ViewMode = 'grid' | 'tree';

interface DirectoryState {
  view: ViewMode;
  query: string;
  category: string;
  status: '' | SiteStatus;
}

interface TreeNodeRefs {
  item: HTMLLIElement;
  siteContent: HTMLElement | null;
  groupContent: HTMLElement | null;
  toggleBtn: HTMLButtonElement | null;
  childrenList: HTMLUListElement | null;
}

const VALID_STATUSES = new Set<SiteStatus>([
  'active',
  'development',
  'archived',
]);

function isSiteStatus(value: string | null): value is SiteStatus {
  return value !== null && VALID_STATUSES.has(value as SiteStatus);
}

function isFiltering(state: DirectoryState): boolean {
  return (
    state.query.trim().length > 0 ||
    state.category.length > 0 ||
    state.status.length > 0
  );
}

function parseStateFromUrl(validCategories: Set<string>): DirectoryState {
  const params = new URLSearchParams(window.location.search);

  const rawView = params.get('view');
  const view: ViewMode = rawView === 'tree' ? 'tree' : 'grid';

  const rawCategory = params.get('category');
  const category =
    rawCategory !== null && validCategories.has(rawCategory) ? rawCategory : '';

  const rawStatus = params.get('status');
  const status: '' | SiteStatus = isSiteStatus(rawStatus) ? rawStatus : '';

  const query = params.get('q') ?? '';

  return { view, query, category, status };
}

function syncUrl(state: DirectoryState): void {
  const params = new URLSearchParams(window.location.search);

  if (state.view === 'tree') {
    params.set('view', 'tree');
  } else {
    params.delete('view');
  }

  if (state.category.length > 0) {
    params.set('category', state.category);
  } else {
    params.delete('category');
  }

  if (state.status.length > 0) {
    params.set('status', state.status);
  } else {
    params.delete('status');
  }

  const trimmedQuery = state.query.trim();
  if (trimmedQuery.length > 0) {
    params.set('q', trimmedQuery);
  } else {
    params.delete('q');
  }

  const nextSearch = params.toString();
  const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (nextUrl !== currentUrl) {
    window.history.replaceState(null, '', nextUrl);
  }
}

function initDirectory(): void {
  const dataEl = document.getElementById('directory-data');
  if (!dataEl?.textContent) return;

  let payload: ClientDirectoryPayload;
  try {
    payload = JSON.parse(dataEl.textContent) as ClientDirectoryPayload;
  } catch {
    return;
  }

  const validCategories = new Set(payload.categories);
  const state: DirectoryState = parseStateFromUrl(validCategories);
  const manualCollapsed = new Set<string>();
  const filterCollapsed = new Set<string>();

  const searchInput = document.querySelector<HTMLInputElement>(
    '[data-search-input]',
  );
  const searchClearBtn = document.querySelector<HTMLButtonElement>(
    '[data-search-clear]',
  );
  const viewButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-view-btn]'),
  );
  const categoryButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-category-btn]'),
  );
  const statusButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-status-btn]'),
  );
  const resetButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-reset-filters]'),
  );
  const resultCountEl = document.querySelector<HTMLElement>(
    '[data-result-count]',
  );
  const gridViewEl = document.querySelector<HTMLElement>('[data-grid-view]');
  const treeViewEl = document.querySelector<HTMLElement>('[data-tree-view]');
  const emptyNoSitesEl = document.querySelector<HTMLElement>(
    '[data-empty-no-sites]',
  );
  const emptyNoMatchesEl = document.querySelector<HTMLElement>(
    '[data-empty-no-matches]',
  );

  const categorySections = Array.from(
    document.querySelectorAll<HTMLElement>('[data-category-section]'),
  ).map((section) => ({
    section,
    countEl: section.querySelector<HTMLElement>('[data-category-count]'),
    cards: Array.from(section.querySelectorAll<HTMLElement>('[data-site-card]')),
  }));

  const treeRefs = new Map<string, TreeNodeRefs>();
  document
    .querySelectorAll<HTMLLIElement>('[data-tree-item]')
    .forEach((item) => {
      const nodeId = item.dataset.nodeId;
      if (!nodeId) return;
      treeRefs.set(nodeId, {
        item,
        siteContent: item.querySelector<HTMLElement>(
          ':scope > div > [data-tree-site-content]',
        ),
        groupContent: item.querySelector<HTMLElement>(
          ':scope > div > [data-tree-group-content]',
        ),
        toggleBtn: item.querySelector<HTMLButtonElement>(
          ':scope > div > div > [data-tree-toggle]',
        ),
        childrenList: item.querySelector<HTMLUListElement>(
          ':scope > [data-tree-children]',
        ),
      });
    });

  if (searchInput) {
    searchInput.value = state.query;
  }

  function updateTreeNode(
    node: ClientTreeNode,
    matchedSiteIds: Set<string>,
    filtering: boolean,
  ): boolean {
    const refs = treeRefs.get(node.id);
    if (!refs) return false;

    const directMatch = node.hasSite && matchedSiteIds.has(node.id);
    let visibleChildCount = 0;

    for (const child of node.children) {
      if (updateTreeNode(child, matchedSiteIds, filtering)) {
        visibleChildCount += 1;
      }
    }

    const hasMatchingDescendant = visibleChildCount > 0;
    const visible = !filtering || directMatch || hasMatchingDescendant;
    refs.item.hidden = !visible;

    if (!visible) {
      return false;
    }

    if (node.hasSite && node.children.length > 0) {
      const showAsGroup = filtering && !directMatch;
      if (refs.siteContent) refs.siteContent.hidden = showAsGroup;
      if (refs.groupContent) refs.groupContent.hidden = !showAsGroup;
    }

    if (node.children.length > 0 && refs.toggleBtn && refs.childrenList) {
      if (visibleChildCount === 0) {
        refs.childrenList.hidden = true;
        refs.toggleBtn.disabled = true;
        refs.toggleBtn.setAttribute('aria-hidden', 'true');
        refs.toggleBtn.classList.add('invisible', 'pointer-events-none');
      } else {
        refs.toggleBtn.disabled = false;
        refs.toggleBtn.removeAttribute('aria-hidden');
        refs.toggleBtn.classList.remove('invisible', 'pointer-events-none');

        const isCollapsed = filtering
          ? filterCollapsed.has(node.id)
          : manualCollapsed.has(node.id);

        refs.childrenList.hidden = isCollapsed;
        refs.toggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
        refs.toggleBtn.setAttribute(
          'aria-label',
          `${isCollapsed ? 'Expand' : 'Collapse'} ${node.label}`,
        );
      }
    }

    return !filtering || directMatch || hasMatchingDescendant;
  }

  function render(): void {
    const filtering = isFiltering(state);
    const normalizedQuery = state.query.trim().toLowerCase();
    const matchedSiteIds = new Set<string>();

    for (const site of Object.values(payload.sites)) {
      if (state.category.length > 0 && site.category !== state.category) {
        continue;
      }
      if (state.status.length > 0 && site.status !== state.status) {
        continue;
      }
      if (
        normalizedQuery.length > 0 &&
        !site.searchText.includes(normalizedQuery)
      ) {
        continue;
      }
      matchedSiteIds.add(site.id);
    }

    viewButtons.forEach((btn) => {
      const active = btn.dataset.viewBtn === state.view;
      btn.setAttribute('aria-pressed', String(active));
      btn.dataset.active = String(active);
    });

    categoryButtons.forEach((btn) => {
      const active = (btn.dataset.categoryBtn ?? '') === state.category;
      btn.setAttribute('aria-pressed', String(active));
      btn.dataset.active = String(active);
    });

    statusButtons.forEach((btn) => {
      const active = (btn.dataset.statusBtn ?? '') === state.status;
      btn.setAttribute('aria-pressed', String(active));
      btn.dataset.active = String(active);
    });

    if (searchClearBtn) {
      searchClearBtn.hidden = state.query.length === 0;
    }

    resetButtons.forEach((btn) => {
      const isToolbarReset = !btn.closest('[data-empty-no-matches]');
      if (isToolbarReset) {
        btn.hidden = !filtering;
      }
    });

    if (resultCountEl) {
      const total = payload.totalSites;
      const unit = total === 1 ? 'site' : 'sites';
      resultCountEl.textContent = `Showing ${matchedSiteIds.size} of ${total} ${unit}`;
    }

    const hasNoSites = payload.totalSites === 0;
    const hasNoMatches = !hasNoSites && matchedSiteIds.size === 0;

    if (emptyNoSitesEl) emptyNoSitesEl.hidden = !hasNoSites;
    if (emptyNoMatchesEl) emptyNoMatchesEl.hidden = !hasNoMatches;

    if (gridViewEl) {
      gridViewEl.hidden = hasNoSites || hasNoMatches || state.view !== 'grid';
    }
    if (treeViewEl) {
      treeViewEl.hidden = hasNoSites || hasNoMatches || state.view !== 'tree';
    }

    if (!hasNoSites) {
      for (const { section, countEl, cards } of categorySections) {
        let visibleCards = 0;
        for (const card of cards) {
          const siteId = card.dataset.siteId ?? '';
          const visible = matchedSiteIds.has(siteId);
          card.hidden = !visible;
          if (visible) visibleCards += 1;
        }
        section.hidden = visibleCards === 0;
        if (countEl) {
          countEl.textContent = String(visibleCards);
        }
      }

      for (const rootNode of payload.tree) {
        updateTreeNode(rootNode, matchedSiteIds, filtering);
      }
    }

    syncUrl(state);
  }

  function resetFilters(): void {
    state.query = '';
    state.category = '';
    state.status = '';
    if (searchInput) {
      searchInput.value = '';
    }
    filterCollapsed.clear();
    render();
  }

  function toggleTreeNode(nodeId: string): void {
    const refs = treeRefs.get(nodeId);
    if (!refs?.toggleBtn || refs.toggleBtn.disabled) return;

    const targetSet = isFiltering(state) ? filterCollapsed : manualCollapsed;
    if (targetSet.has(nodeId)) {
      targetSet.delete(nodeId);
    } else {
      targetSet.add(nodeId);
    }
    render();
  }

  searchInput?.addEventListener('input', () => {
    state.query = searchInput.value;
    filterCollapsed.clear();
    render();
  });

  searchInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.query.length > 0) {
      event.preventDefault();
      state.query = '';
      searchInput.value = '';
      filterCollapsed.clear();
      render();
    }
  });

  searchClearBtn?.addEventListener('click', () => {
    state.query = '';
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    filterCollapsed.clear();
    render();
  });

  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextView = btn.dataset.viewBtn;
      if (nextView === 'grid' || nextView === 'tree') {
        state.view = nextView;
        render();
      }
    });
  });

  categoryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.categoryBtn ?? '';
      filterCollapsed.clear();
      render();
    });
  });

  statusButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.statusBtn ?? '';
      state.status = next === '' ? '' : isSiteStatus(next) ? next : '';
      filterCollapsed.clear();
      render();
    });
  });

  resetButtons.forEach((btn) => {
    btn.addEventListener('click', resetFilters);
  });

  treeViewEl?.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const toggleBtn = target.closest<HTMLButtonElement>('[data-tree-toggle]');
    if (toggleBtn?.dataset.treeToggle) {
      toggleTreeNode(toggleBtn.dataset.treeToggle);
      return;
    }

    const groupToggle = target.closest<HTMLElement>('[data-tree-group-toggle]');
    if (groupToggle?.dataset.treeGroupToggle) {
      toggleTreeNode(groupToggle.dataset.treeGroupToggle);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (
      event.key !== '/' ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      !searchInput
    ) {
      return;
    }
    const active = document.activeElement;
    if (
      active instanceof HTMLInputElement ||
      active instanceof HTMLTextAreaElement ||
      active instanceof HTMLSelectElement ||
      (active instanceof HTMLElement && active.isContentEditable)
    ) {
      return;
    }
    event.preventDefault();
    searchInput.focus();
  });

  window.addEventListener('popstate', () => {
    const next = parseStateFromUrl(validCategories);
    state.view = next.view;
    state.query = next.query;
    state.category = next.category;
    state.status = next.status;
    if (searchInput) {
      searchInput.value = state.query;
    }
    filterCollapsed.clear();
    render();
  });

  render();
}

initDirectory();

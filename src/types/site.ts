export type SiteStatus = 'active' | 'development' | 'archived';

export interface Site {
  name: string;
  url: string;
  description: string;
  icon?: string;
  category: string;
  status: SiteStatus;
  githubUrl?: string;
}

export interface TreeNode {
  label: string;
  site?: Site;
  children?: TreeNode[];
}

export type ResolvedIcon =
  | {
      type: 'lucide';
      name: string;
      svg: string;
    }
  | {
      type: 'custom';
      src: string;
      svg?: string;
    };

export interface DirectorySite {
  id: string;
  nodeLabel: string;
  ancestorLabels: string[];
  displayDomain: string;
  searchText: string;
  site: Site;
  resolvedIcon: ResolvedIcon;
}

export interface ResolvedTreeNode {
  id: string;
  label: string;
  ancestorLabels: string[];
  site?: DirectorySite;
  children: ResolvedTreeNode[];
}

export interface CategoryGroup {
  category: string;
  sites: DirectorySite[];
}

export interface DirectoryData {
  tree: ResolvedTreeNode[];
  sites: DirectorySite[];
  categories: string[];
  groupedSites: CategoryGroup[];
}

export interface ClientSiteIndex {
  id: string;
  category: string;
  status: SiteStatus;
  searchText: string;
}

export interface ClientTreeNode {
  id: string;
  label: string;
  hasSite: boolean;
  children: ClientTreeNode[];
}

export interface ClientDirectoryPayload {
  totalSites: number;
  categories: string[];
  sites: Record<string, ClientSiteIndex>;
  tree: ClientTreeNode[];
}

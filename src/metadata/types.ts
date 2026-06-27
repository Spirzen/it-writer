import type { LevelTag, ObligationTag, PortalId, RoleTag, StatusTag } from '../ecosystem/constants';

export type RelatedLink = {
  title: string;
  doc: string;
};

export type ArticleMetadata = {
  portal: PortalId;
  title: string;
  description: string;
  roles: RoleTag[];
  obligation: ObligationTag;
  level: LevelTag;
  status?: StatusTag;
  related: RelatedLink[];
  exportPath: string;
  includePlayImport: boolean;
};

export type WriterDocument = {
  metadata: ArticleMetadata;
  /** Полный файл: frontmatter + тело (то, что видит редактор). */
  source: string;
  updatedAt: string;
};

export type LintSeverity = 'error' | 'warning';

export type LintIssue = {
  id: string;
  severity: LintSeverity;
  message: string;
};

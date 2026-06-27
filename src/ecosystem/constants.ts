export const ECOSYSTEM_URLS = {
  kb: 'https://spirzen.ru',
  code: 'https://code.spirzen.ru',
  play: 'https://play.spirzen.ru',
  assets: 'https://assets.spirzen.ru',
  terms: 'https://terms.spirzen.ru',
  lab: 'https://lab.spirzen.ru',
  tools: 'https://tools.spirzen.ru',
} as const;

export const ROLE_TAGS = [
  'all',
  'analytic',
  'engineer',
  'developer',
  'architector',
  'tester',
  'manager',
  'reference',
  'human',
] as const;

export type RoleTag = (typeof ROLE_TAGS)[number];

export const OBLIGATION_TAGS = ['required', 'notrequired'] as const;
export type ObligationTag = (typeof OBLIGATION_TAGS)[number];

export const LEVEL_TAGS = ['beginner', 'advanced'] as const;
export type LevelTag = (typeof LEVEL_TAGS)[number];

export const STATUS_TAGS = ['inprogress'] as const;
export type StatusTag = (typeof STATUS_TAGS)[number];

export const ROLE_LABELS: Record<RoleTag, string> = {
  all: 'Всем',
  analytic: 'Аналитику',
  engineer: 'Инженеру',
  developer: 'Разработчику',
  architector: 'Архитектору',
  tester: 'Тестировщику',
  manager: 'Руководителю',
  reference: 'Справочник',
  human: 'Техническому писателю',
};

export const OBLIGATION_HTML: Record<ObligationTag, string> = {
  required: '  <span class="tag tag-required">ОБЯЗАТЕЛЬНО</span>',
  notrequired: '  <span class="tag tag-notrequired">НЕ ОБЯЗАТЕЛЬНО</span>',
};

export const LEVEL_HTML: Record<LevelTag, string> = {
  beginner: '  <span class="tag tag-beginner">ДЛЯ НОВИЧКОВ</span>',
  advanced: '  <span class="tag tag-advanced">НЕ ДЛЯ НОВИЧКОВ</span>',
};

export const STATUS_HTML: Record<StatusTag, string> = {
  inprogress: '  <span class="tag tag-inprogress">В РАЗРАБОТКЕ</span>',
};

export const STORAGE_KEY = 'it-writer-draft-v1';

export type PortalId = 'encyclopedia' | 'lab' | 'tools' | 'terms';

export const PORTAL_LABELS: Record<PortalId, string> = {
  encyclopedia: 'Энциклопедия (spirzen.ru)',
  lab: 'Лаборатория (lab.spirzen.ru)',
  tools: 'Инструменты (tools.spirzen.ru)',
  terms: 'Глоссарий (terms.spirzen.ru)',
};

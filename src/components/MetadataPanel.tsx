import {
  LEVEL_TAGS,
  OBLIGATION_TAGS,
  PORTAL_LABELS,
  ROLE_LABELS,
  ROLE_TAGS,
  STATUS_TAGS,
  type PortalId,
  type RoleTag,
} from '../ecosystem/constants';
import { TEMPLATE_OPTIONS } from '../metadata/templates';
import type { ArticleMetadata, RelatedLink } from '../metadata/types';

type Props = {
  metadata: ArticleMetadata;
  onChange: (patch: Partial<ArticleMetadata>) => void;
  onApplyMetaBlocks: () => void;
  onSyncTitle: () => void;
};

export function MetadataPanel({ metadata, onChange, onApplyMetaBlocks, onSyncTitle }: Props) {
  const toggleRole = (role: RoleTag) => {
    const roles = metadata.roles.includes(role)
      ? metadata.roles.filter((r) => r !== role)
      : [...metadata.roles, role];
    onChange({ roles });
  };

  const updateRelated = (index: number, patch: Partial<RelatedLink>) => {
    const related = metadata.related.map((item, i) => (i === index ? { ...item, ...patch } : item));
    onChange({ related });
  };

  return (
    <aside className="metadata-panel">
      <h2 className="panel-title">Метаданные</h2>

      <label className="field">
        <span>Шаблон / портал</span>
        <select
          value={metadata.portal}
          onChange={(e) => onChange({ portal: e.target.value as PortalId })}
        >
          {TEMPLATE_OPTIONS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Заголовок (title)</span>
        <input
          type="text"
          value={metadata.title}
          onChange={(e) => onChange({ title: e.target.value })}
        />
        <button type="button" className="btn-link" onClick={onSyncTitle}>
          Синхронизировать H1 в тексте
        </button>
      </label>

      <label className="field">
        <span>Описание (description)</span>
        <textarea
          rows={3}
          value={metadata.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Кратко для поиска и SEO"
        />
      </label>

      <fieldset className="field-group">
        <legend>Обязательность</legend>
        {OBLIGATION_TAGS.map((tag) => (
          <label key={tag} className="radio-chip">
            <input
              type="radio"
              name="obligation"
              checked={metadata.obligation === tag}
              onChange={() => onChange({ obligation: tag })}
            />
            {tag === 'required' ? 'ОБЯЗАТЕЛЬНО' : 'НЕ ОБЯЗАТЕЛЬНО'}
          </label>
        ))}
      </fieldset>

      <fieldset className="field-group">
        <legend>Уровень</legend>
        {LEVEL_TAGS.map((tag) => (
          <label key={tag} className="radio-chip">
            <input
              type="radio"
              name="level"
              checked={metadata.level === tag}
              onChange={() => onChange({ level: tag })}
            />
            {tag === 'beginner' ? 'ДЛЯ НОВИЧКОВ' : 'НЕ ДЛЯ НОВИЧКОВ'}
          </label>
        ))}
      </fieldset>

      <fieldset className="field-group">
        <legend>Статус</legend>
        <label className="check-chip">
          <input
            type="checkbox"
            checked={metadata.status === 'inprogress'}
            onChange={(e) => onChange({ status: e.target.checked ? STATUS_TAGS[0] : undefined })}
          />
          В РАЗРАБОТКЕ
        </label>
      </fieldset>

      <fieldset className="field-group">
        <legend>Аудитория</legend>
        <div className="chip-grid">
          {ROLE_TAGS.map((role) => (
            <label key={role} className="check-chip">
              <input
                type="checkbox"
                checked={metadata.roles.includes(role)}
                onChange={() => toggleRole(role)}
              />
              {ROLE_LABELS[role]}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="field">
        <span>Путь экспорта</span>
        <input
          type="text"
          value={metadata.exportPath}
          onChange={(e) => onChange({ exportPath: e.target.value })}
          placeholder="docs/encyclopedia/..."
        />
        <small className="field-hint">Подсказка: {PORTAL_LABELS[metadata.portal]}</small>
      </label>

      <label className="check-chip field">
        <input
          type="checkbox"
          checked={metadata.includePlayImport}
          onChange={(e) => onChange({ includePlayImport: e.target.checked })}
        />
        Шаблон с import ExternalPlayEmbed
      </label>

      <div className="related-section">
        <div className="related-header">
          <span>Связанные материалы (related)</span>
          <button
            type="button"
            className="btn-link"
            onClick={() =>
              onChange({
                related: [...metadata.related, { title: '', doc: '' }],
              })
            }
          >
            + Добавить
          </button>
        </div>
        {metadata.related.map((link, index) => (
          <div key={index} className="related-row">
            <input
              type="text"
              placeholder="title"
              value={link.title}
              onChange={(e) => updateRelated(index, { title: e.target.value })}
            />
            <input
              type="text"
              placeholder="doc path"
              value={link.doc}
              onChange={(e) => updateRelated(index, { doc: e.target.value })}
            />
            <button
              type="button"
              className="btn-icon"
              aria-label="Удалить"
              onClick={() =>
                onChange({ related: metadata.related.filter((_, i) => i !== index) })
              }
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <button type="button" className="btn secondary full" onClick={onApplyMetaBlocks}>
        Обновить блоки меток в тексте
      </button>
    </aside>
  );
}

import type { LintIssue } from '../metadata/types';
import { lintSummary } from '../lint/lintArticle';

type Props = {
  issues: LintIssue[];
};

export function LintPanel({ issues }: Props) {
  const { errors, warnings } = lintSummary(issues);

  if (issues.length === 0) {
    return (
      <div className="lint-panel lint-panel--ok">
        <strong>Линтер:</strong> замечаний нет — можно экспортировать.
      </div>
    );
  }

  return (
    <div className="lint-panel">
      <div className="lint-summary">
        <strong>Линтер:</strong>{' '}
        {errors > 0 && <span className="lint-count lint-count--error">{errors} ошибок</span>}
        {warnings > 0 && (
          <span className="lint-count lint-count--warn">{warnings} предупреждений</span>
        )}
      </div>
      <ul className="lint-list">
        {issues.map((issue) => (
          <li key={issue.id} className={`lint-item lint-item--${issue.severity}`}>
            {issue.message}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Backup: every saved project and form in one file, so work can move to another computer or
// survive clearing the browser. The file can be password-protected (see crypto.js).

import { isProject } from './project.js';

export const BACKUP_KIND = 'lumora-backup';

export function buildBackup({ projects = [], forms = [], appVersion = '' }) {
  return { kind: BACKUP_KIND, v: 1, appVersion, savedAt: new Date().toISOString(), projects, forms };
}

export const isBackup = (json) => json?.kind === BACKUP_KIND;

/** Check a backup and return the projects and forms that look valid. */
export function readBackup(json) {
  if (!isBackup(json)) throw new Error('This isn’t a Lumora backup file.');
  const projects = (Array.isArray(json.projects) ? json.projects : []).filter((p) => isProject(p) && p.id && p.data);
  const forms = (Array.isArray(json.forms) ? json.forms : []).filter((r) => r?.form?.id && Array.isArray(r.form.fields));
  return { projects, forms, savedAt: json.savedAt };
}

export function backupSummary({ projects, forms }) {
  const p = projects.length;
  const f = forms.length;
  const answers = forms.reduce((n, r) => n + (r.responses?.length ?? 0), 0);
  return `${p} project${p === 1 ? '' : 's'} and ${f} form${f === 1 ? '' : 's'}${f ? ` (${answers} answer${answers === 1 ? '' : 's'})` : ''}`;
}

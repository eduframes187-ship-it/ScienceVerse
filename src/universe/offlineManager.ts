export interface OfflineStudySheet {
  id: string;
  subject: 'biology' | 'chemistry' | 'physics';
  kind: string;
  topicTag: string;
  title: string;
  summary: string;
  bulletPoints: string[];
  formulasTex?: string[];
}

const OFFLINE_MATERIALS_KEY = 'scienceverse.offline.materials.v1';

export function readOfflineMaterialIds(): string[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(OFFLINE_MATERIALS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function writeOfflineMaterials(ids: string[], snapshotItems: OfflineStudySheet[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(OFFLINE_MATERIALS_KEY, JSON.stringify(ids));
      localStorage.setItem(`${OFFLINE_MATERIALS_KEY}.payload`, JSON.stringify(snapshotItems));
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function readOfflineMaterialSnapshots(): OfflineStudySheet[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(`${OFFLINE_MATERIALS_KEY}.payload`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OfflineStudySheet[]) : [];
  } catch {
    return [];
  }
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildOfflineStudyPackHtml(materials: OfflineStudySheet[]): string {
  const sections = materials
    .map(
      (m) => `
    <article style="border:1px solid #cbd5e1;border-radius:14px;padding:18px;margin-bottom:16px;background:#ffffff;">
      <p style="font-size:12px;font-weight:700;color:#0f766e;text-transform:uppercase;margin:0 0 6px;">${escapeHtml(m.subject)} · ${escapeHtml(m.kind)} · ${escapeHtml(m.topicTag)}</p>
      <h2 style="font-size:20px;margin:0 0 8px;color:#0f172a;">${escapeHtml(m.title)}</h2>
      <p style="color:#334155;font-size:14px;line-height:1.5;margin:0 0 12px;">${escapeHtml(m.summary)}</p>
      <ul style="padding-left:20px;color:#1e293b;font-size:14px;line-height:1.6;">
        ${m.bulletPoints.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
      </ul>
      ${
        m.formulasTex && m.formulasTex.length > 0
          ? `<p style="font-family:monospace;background:#f1f5f9;padding:8px 12px;border-radius:8px;font-size:13px;">Formulas: ${m.formulasTex.map(escapeHtml).join(' | ')}</p>`
          : ''
      }
    </article>`,
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>SCIENCEVERSE Offline Study Pack</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;max-width:860px;margin:0 auto;padding:24px;">
  <header style="border-bottom:2px solid #0d9488;padding-bottom:12px;margin-bottom:24px;">
    <h1 style="margin:0;font-size:26px;">SCIENCEVERSE — Offline Study Pack</h1>
    <p style="margin:6px 0 0;color:#475569;font-size:13px;">Saved for offline review (${materials.length} study sheets) · Explore Science Beyond Boundaries</p>
  </header>
  ${sections || '<p>No study sheets selected yet.</p>'}
</body>
</html>`;
}

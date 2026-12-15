// Lightweight client-side CSV export used by admin "Export" buttons.
export function exportCsv(filename: string, rows: Record<string, any>[]) {
  const data = Array.isArray(rows) ? rows : [];
  if (data.length === 0) {
    // Still produce a file so the click does something meaningful.
    triggerDownload(filename, 'No data available\n');
    return;
  }
  const headers = Array.from(
    data.reduce((set: Set<string>, r) => {
      Object.keys(r ?? {}).forEach((k) => set.add(k));
      return set;
    }, new Set<string>())
  );
  const escape = (v: any) => {
    const s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.join(','), ...data.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
  triggerDownload(filename, csv);
}

function triggerDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

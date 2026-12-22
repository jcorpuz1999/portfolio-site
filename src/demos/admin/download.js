function save(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const cell = v => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};

export function downloadCSV(filename, columns, rows) {
  const head = columns.map(c => cell(c.label)).join(',');
  const body = rows.map(r => columns.map(c => cell(c.value(r))).join(','));
  save(new Blob([[head, ...body].join('\n')], { type: 'text/csv;charset=utf-8' }), filename);
}

export function downloadJSON(filename, data) {
  save(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), filename);
}

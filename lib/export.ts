export function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function escapeCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

export function toCsv(headers: string[], rows: string[][]) {
  return [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
}

export function exportCsv(filename: string, headers: string[], rows: string[][]) {
  downloadFile(filename, `\uFEFF${toCsv(headers, rows)}`, "text/csv;charset=utf-8");
}

export function exportExcel(filename: string, headers: string[], rows: string[][]) {
  const head = headers.map((cell) => `<th>${cell}</th>`).join("");
  const body = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
    .join("");
  const html = `<html><head><meta charset="utf-8"></head><body><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></body></html>`;
  downloadFile(filename, html, "application/vnd.ms-excel");
}

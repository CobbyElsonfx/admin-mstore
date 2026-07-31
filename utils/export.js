function escapeCsvValue(value) {
  const text = value == null ? "" : String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function exportToCsv(filename, rows, headers) {
  const headerLine = headers.map((header) => escapeCsvValue(header.label)).join(",");
  const bodyLines = rows.map((row) =>
    headers.map((header) => escapeCsvValue(row[header.key])).join(",")
  );
  const csv = [headerLine, ...bodyLines].join("\n");
  downloadBlob(filename, csv, "text/csv;charset=utf-8;");
}

export function exportToExcel(filename, rows, headers) {
  const headerLine = headers.map((header) => escapeCsvValue(header.label)).join("\t");
  const bodyLines = rows.map((row) =>
    headers.map((header) => escapeCsvValue(row[header.key])).join("\t")
  );
  const content = "\uFEFF" + [headerLine, ...bodyLines].join("\n");
  downloadBlob(
    filename.endsWith(".xls") ? filename : `${filename}.xls`,
    content,
    "application/vnd.ms-excel;charset=utf-8;"
  );
}

export function exportToPdf(title, rows, headers) {
  const tableHeaders = headers.map((header) => `<th>${header.label}</th>`).join("");
  const tableRows = rows
    .map(
      (row) =>
        `<tr>${headers.map((header) => `<td>${row[header.key] ?? ""}</td>`).join("")}</tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html>
<head>
  <title>${title}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 24px; }
    h1 { font-size: 20px; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background: #f5f5f5; }
  </style>
</head>
<body>
  <h1>${title}</h1>
  <table>
    <thead><tr>${tableHeaders}</tr></thead>
    <tbody>${tableRows}</tbody>
  </table>
</body>
</html>`;

  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    throw new Error("Unable to open print window. Allow pop-ups and try again.");
  }
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

function downloadBlob(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

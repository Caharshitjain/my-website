"use client";

type Cell = string | number | boolean | null | undefined;

type ExportProps = {
  filename: string;
  label: string;
  headers: string[];
  rows: Cell[][];
};

function escapeCSV(value: Cell) {
  let text = String(value ?? "");

  // Prevent spreadsheet formula injection.
  if (
    typeof value === "string" &&
    /^[\s\uFEFF]*[=+\-@]/.test(text)
  ) {
    text = "'" + text;
  }

  return '"' + text.replace(/"/g, '""') + '"';
}

export default function PaymentExport({
  filename,
  label,
  headers,
  rows,
}: ExportProps) {

  function downloadCSV() {

    const csv = [headers, ...rows]
      .map((row) =>
        row.map(escapeCSV).join(",")
      )
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    const date = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    link.download = `${filename}_${date}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <button
      type="button"
      className="payment-export-button"
      onClick={downloadCSV}
    >
      {label} ({rows.length})
    </button>
  );
}
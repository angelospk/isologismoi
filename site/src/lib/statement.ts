import { formatMoney, type Figure } from "./api";

export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const GROUPS: [string, [string, string][]][] = [
  ["Αποτελέσματα", [
    ["turnover", "Κύκλος εργασιών"],
    ["ebitda", "EBITDA"],
    ["ebit", "Αποτέλεσμα προ τόκων και φόρων"],
    ["pre_tax_profit", "Αποτέλεσμα προ φόρων"],
    ["net_profit", "Αποτέλεσμα μετά από φόρους"],
  ]],
  ["Ισολογισμός", [
    ["total_assets", "Σύνολο ενεργητικού"],
    ["equity", "Ίδια κεφάλαια"],
  ]],
];

/**
 * The figures of one fiscal year as a ruled ledger. Every rule under a row is
 * drawn to the same scale, so its length shows the size of the amount.
 */
export function statementTable(figures: Record<string, Figure>): string {
  const max = Math.max(1, ...Object.values(figures).map((f) => Math.abs(f.value)));
  const groups = GROUPS.map(([title, lines]) => {
    const rows = lines
      .filter(([key]) => figures[key])
      .map(([key, label]) => {
        const f = figures[key];
        const source = f.source === "derived" ? "υπολογισμένο" : f.page ? `σελ. ${f.page}` : "";
        const width = ((Math.abs(f.value) / max) * 100).toFixed(2);
        return `<tr${f.value < 0 ? ' class="negative"' : ""}>
          <th scope="row">${esc(label)}<span class="rule" style="width:${width}%"></span></th>
          <td class="source">${esc(source)}</td>
          <td class="num">${esc(formatMoney(f.value))}</td></tr>`;
      })
      .join("");
    return rows && `<tbody><tr class="group"><th scope="rowgroup" colspan="3">${title}</th></tr>${rows}</tbody>`;
  });
  return `<table class="figures">${groups.join("")}</table>`;
}

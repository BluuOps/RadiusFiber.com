// Generates public/graphics/oss-bss-workflow.svg from the subscriber lifecycle
// steps, using Lucide icon geometry so icons match the website.
import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const iconNodes = async (name) => {
  const src = await fs.readFile(path.join(root, `node_modules/@lucide/astro/src/icons/${name}.ts`), "utf8");
  return JSON.parse(src.match(/const iconData: LucideIconData = (\{.*\});/)[1]).node;
};
const renderIcon = (nodes, x, y, size, color) =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${1.75 * 24 / size * (size / 24)}" stroke-linecap="round" stroke-linejoin="round">` +
  nodes.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(" ")}/>`).join("") +
  `</g>`;

export const steps = [
  { n: "01", title: "Customer created", module: "CRM & CUSTOMERS", icon: "users" },
  { n: "02", title: "PPPoE account & plan", module: "RADIUS & AAA", icon: "signal" },
  { n: "03", title: "Core assigned to drop", module: "INFRASTRUCTURE", icon: "cable" },
  { n: "04", title: "Installed on site", module: "FIELD OPERATIONS", icon: "wrench" },
  { n: "05", title: "Session goes live", module: "NETWORK OPERATIONS", icon: "activity" },
  { n: "06", title: "Payment & recharge", module: "BILLING & PAYMENTS", icon: "wallet" },
];

const W = 1120, H = 300, x0 = 93, dx = 187, cy = 96;
const fibre = ["#F2A900", "#34A33A", "#7A4B22", "#1F4FD1", "#9AA2AE", "#E0141E"];
let body = "";
body += `<line x1="${x0}" y1="${cy}" x2="${x0 + dx * 5}" y2="${cy}" stroke="#E8EEF6" stroke-width="14" stroke-linecap="round"/>`;
fibre.forEach((c, i) => {
  body += `<line x1="${x0}" y1="${cy - 5 + i * 2}" x2="${x0 + dx * 5}" y2="${cy - 5 + i * 2}" stroke="${c}" stroke-width="1.2" opacity=".55"/>`;
});
for (const [i, s] of steps.entries()) {
  const x = x0 + dx * i;
  const last = i === steps.length - 1;
  body += `<circle cx="${x}" cy="${cy}" r="34" fill="${last ? "#0070D0" : "#FFFFFF"}" stroke="${last ? "#0070D0" : "#D3DDEA"}" stroke-width="1.5"/>`;
  body += renderIcon(await iconNodes(s.icon), x - 13, cy - 13, 26, last ? "#FFFFFF" : "#0070D0");
  body += `<text x="${x}" y="${cy + 66}" text-anchor="middle" class="n">${s.n}</text>`;
  body += `<text x="${x}" y="${cy + 90}" text-anchor="middle" class="t">${s.title.replace("&", "&amp;")}</text>`;
  body += `<text x="${x}" y="${cy + 110}" text-anchor="middle" class="c">${s.module.replace("&", "&amp;")}</text>`;
}
// Renewal loop: recharge extends the PPPoE account.
const xa = x0 + dx * 5, xb = x0 + dx;
body += `<path d="M${xa} ${cy + 124}V${cy + 150}Q${xa} ${cy + 170} ${xa - 20} ${cy + 170}H${xb + 20}Q${xb} ${cy + 170} ${xb} ${cy + 150}V${cy + 126}" fill="none" stroke="#0070D0" stroke-width="1.5" stroke-dasharray="5 5" marker-end="url(#wf-a)"/>`;
body += `<rect x="${(xa + xb) / 2 - 150}" y="${cy + 158}" width="300" height="24" rx="12" fill="#FFFFFF"/>`;
body += `<text x="${(xa + xb) / 2}" y="${cy + 174}" text-anchor="middle" class="c" style="fill:#0070D0">RECHARGE EXTENDS THE PPPOE ACCOUNT</text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="wf-t wf-d">
  <title id="wf-t">The RadiusFiber subscriber lifecycle</title>
  <desc id="wf-d">${steps.map((s) => `${s.n} ${s.title} (${s.module.toLowerCase()})`).join(", ").replace(/&/g, "&amp;")}. A recharge extends the PPPoE account and the cycle continues.</desc>
  <style>
    .n{font:500 11px 'JetBrains Mono',Consolas,ui-monospace,monospace;letter-spacing:.1em;fill:#0070D0}
    .t{font:600 15px 'Inter Variable',Inter,'Segoe UI',system-ui,sans-serif;fill:#002870}
    .c{font:500 10px 'JetBrains Mono',Consolas,ui-monospace,monospace;letter-spacing:.1em;fill:#56657A}
  </style>
  <defs><marker id="wf-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0070D0"/></marker></defs>
  ${body}
</svg>
`;
await fs.writeFile(path.join(root, "public/graphics/oss-bss-workflow.svg"), svg);
console.log("graphics written");

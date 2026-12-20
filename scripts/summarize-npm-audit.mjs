import fs from "node:fs";

const reportPath = process.argv[2] ?? "npm-audit.json";
const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
const counts = report.metadata?.vulnerabilities ?? {};
const totals = ["info", "low", "moderate", "high", "critical"].map((severity) =>
  `${severity}=${counts[severity] ?? 0}`
).join(" ");
console.log(`npm audit summary: ${totals}; total=${counts.total ?? 0}`);

for (const [name, item] of Object.entries(report.vulnerabilities ?? {})) {
  const v = item;
  const via = (v.via ?? []).map((entry) =>
    typeof entry === "string" ? entry : `${entry.title ?? entry.name ?? "advisory"} (${entry.url ?? "no URL"})`
  ).join("; ");
  console.log(JSON.stringify({
    package: name,
    severity: v.severity,
    direct: v.isDirect,
    range: v.range,
    nodes: v.nodes,
    via,
    fixAvailable: v.fixAvailable,
  }));
}

if ((counts.high ?? 0) > 0 || (counts.critical ?? 0) > 0) {
  console.error("High or critical dependency vulnerabilities remain.");
  process.exitCode = 1;
}

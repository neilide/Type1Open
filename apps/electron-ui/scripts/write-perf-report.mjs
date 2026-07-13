import fs from "node:fs";
import path from "node:path";

const reportPath = path.resolve("perf-report.json");
const fallback = {
  generatedAt: new Date().toISOString(),
  note: "Run npm run test:perf to populate perf rows via Playwright output.",
  rows: [],
};

if (!fs.existsSync(reportPath)) {
  fs.writeFileSync(reportPath, `${JSON.stringify(fallback, null, 2)}\n`, "utf8");
}

console.log(`Perf report at ${reportPath}`);

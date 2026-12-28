import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const outDir = "/tmp/lse-test-out";
fs.rmSync(outDir, { recursive: true, force: true });

execFileSync(
  process.execPath,
  [path.join(rootDir, "node_modules/typescript/bin/tsc"), "-p", "tsconfig.test.json"],
  { cwd: rootDir, stdio: "inherit" }
);

// Register path aliases for CommonJS runtime execution of compiled tests
const hookFile = path.join(outDir, "alias-hook.cjs");
fs.writeFileSync(
  hookFile,
  `
const Module = require('node:module');
const path = require('node:path');
const outDir = ${JSON.stringify(outDir)};
const origResolve = Module._resolveFilename;
Module._resolveFilename = function(request, parent, isMain, options) {
  if (request.startsWith('@/')) {
    return origResolve.call(this, path.join(outDir, 'src', request.slice(2)), parent, isMain, options);
  }
  if (request.startsWith('@shared/')) {
    return origResolve.call(this, path.join(outDir, 'shared', request.slice(8)), parent, isMain, options);
  }
  return origResolve.call(this, request, parent, isMain, options);
};
`,
  "utf8"
);

execFileSync(
  process.execPath,
  ["-r", hookFile, "--test", path.join(outDir, "tests", "multi-domain.test.js")],
  { cwd: rootDir, stdio: "inherit" }
);

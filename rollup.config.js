import commonjs from "@rollup/plugin-commonjs";
import { nodeResolve } from "@rollup/plugin-node-resolve";
import json from "@rollup/plugin-json";
import typescript from "@rollup/plugin-typescript";

// Bundle a no-op `debug` so the DEBUG env var cannot make dependencies
// (follow-redirects, agent-base, https-proxy-agent) log request options and headers.
const DEBUG_STUB_ID = "\0debug-noop";
const noopDebug = {
  name: "noop-debug",
  resolveId: (source) => (source === "debug" ? DEBUG_STUB_ID : null),
  load: (id) =>
    id === DEBUG_STUB_ID
      ? [
          "function noopLogger() {}",
          "noopLogger.enabled = false;",
          "noopLogger.extend = function () { return noopLogger; };",
          "export default function createDebug() { return noopLogger; }",
        ].join("\n")
      : null,
};

/** @type {import('rollup').RollupOptions} */
const config = {
  input: "src/index.ts",
  output: {
    esModule: false,
    inlineDynamicImports: true,
    file: "dist/index.cjs",
    format: "cjs",
    sourcemap: true,
    banner: "#!/usr/bin/env node",
  },
  plugins: [
    noopDebug,
    typescript({
      declaration: false,
      tsconfig: "./tsconfig.json"
    }),
    commonjs(),
    nodeResolve({ preferBuiltins: true }),
    json()
  ],
}

export default config;
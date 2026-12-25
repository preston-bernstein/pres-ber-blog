// Dependency contract (core-logic pack). This repo is a Hugo site. The JS that exists is its scripts, the
// helpers under scripts/lib, and the Playwright tests; the Hugo content and the theme are not analyzed.
const NODE_IO =
  "^(node:)?(fs|fs/promises|child_process|net|http|https|http2|dgram|dns|tls|cluster|worker_threads)$";

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "cl-no-cycles",
      comment: "No import cycles.",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "cl-deps-inward",
      comment: "Scripts and helpers never import from tests; tests import them.",
      severity: "error",
      from: { path: "^scripts/" },
      to: { path: "^tests/" },
    },
    {
      name: "cl-core-no-io",
      comment:
        "A helper under scripts/lib has no side effects: no file system, network or child process, and no npm package.",
      severity: "error",
      from: { path: "^scripts/lib/" },
      to: {
        path: [NODE_IO, "(^|/)node_modules/"],
      },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "^(public|resources|themes)/" },
  },
};

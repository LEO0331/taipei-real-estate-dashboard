module.exports = {
  forbidden: [
    { name: 'no-unresolved', severity: 'error', from: {}, to: { couldNotResolve: true } },
    { name: 'no-cycles', severity: 'error', from: {}, to: { circular: true } },
    {
      name: 'browser-no-build-inputs',
      severity: 'error',
      from: { path: '^(src/|public/sw\\.js$)', pathNot: '\\.test\\.' },
      to: { path: '^(scripts/|data/|public/data/|vite\\.config\\.)' },
    },
    {
      name: 'browser-no-node',
      severity: 'error',
      from: { path: '^(src/|public/sw\\.js$)', pathNot: '\\.test\\.' },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'scripts-no-ui',
      severity: 'error',
      from: { path: '^scripts/' },
      to: { path: '^src/', pathNot: '^src/(models\\.ts$|types/|utils/)' },
    },
    {
      name: 'no-test-imports-in-production',
      severity: 'error',
      from: { pathNot: '\\.test\\.' },
      to: { path: '\\.test\\.' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.app.json' },
  },
};

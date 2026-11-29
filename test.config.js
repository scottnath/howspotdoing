/**
 * Unit tests run on the Node test runner from @scottnath/devx.
 * Run with: npm test (node --import tsx test.config.js --coverage)
 */
import { runNodeTests } from '@scottnath/devx/test-runner';

runNodeTests({
  testDir: 'src',
  coverageExcludeGlobs: ['**/*.test.ts', '**/mocks/**'],
});

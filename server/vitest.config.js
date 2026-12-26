import { defineConfig } from 'vitest/config';
import { testEnv } from './tests/setup/testEnv.js';

// Tests run against a dedicated PostgreSQL database (voltex_test).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    globalSetup: ['tests/setup/globalSetup.js'],
    // Test files share one database, so they must run one after another.
    fileParallelism: false,
    env: testEnv,
  },
});

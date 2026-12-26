// Single source of truth for test environment variables.
// Shared by vitest.config.js (workers) and globalSetup.js (migrations), which run in different processes.
export const testEnv = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://voltex:voltex_dev_password@localhost:5432/voltex_test?schema=public',
  JWT_SECRET: 'test-secret-key-that-is-at-least-32-chars-long',
  JWT_EXPIRES_IN: '15m',
  ADMIN_EMAIL: 'admin@test.local',
  ADMIN_PASSWORD: 'test-admin-password-123',
  RATE_LIMIT_MAX: '1000',
  LOGIN_RATE_LIMIT_MAX: '10',
  REQUEST_RATE_LIMIT_MAX: '20',
};

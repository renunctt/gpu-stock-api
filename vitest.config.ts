import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgres://test:test@localhost:5432/test',
      JWT_SECRET: 'test-secret-that-is-longer-than-thirty-two-characters',
      JWT_EXPIRES_IN: '3600',
      LOG_LEVEL: 'silent'
    }
  }
})

import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8', // or 'c8' if you prefer
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'tests/',
        'dist/',
        '**/*.test.ts',
        '**/*.config.*',
        'prisma/',
        '**/generated/**',
      ],
      include: ['src/**/*.ts'],
      reportsDirectory: './coverage',
      lines: 80,
      functions: 80,
      branches: 80,
      statements: 80,
    },
  },
})

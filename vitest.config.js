import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Use jsdom environment for DOM-related tests
    environment: 'jsdom',
    // Test file patterns
    include: ['tests/**/*.test.js', 'tests/**/*.spec.js'],
    // Run tests sequentially for predictability
    sequence: {
      shuffle: false,
    },
    // Global test setup
    globals: true,
    // Coverage config
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/js/modules/**/*.js', 'src/data/**/*.js'],
      exclude: ['**/*.test.js'],
    },
  },
});

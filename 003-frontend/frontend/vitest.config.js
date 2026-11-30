import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/functional/**/*.test.js', 'tests/ui/**/*.test.js'],
    reporters: ['default', 'allure-vitest/reporter'],
    testTimeout: 15000,
  },
})

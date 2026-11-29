import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/core/**/*.test.ts', 'src/main/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: [
        'src/core/**/*.ts',
        'src/main/db/**/*.ts',
        'src/main/blockEdit.ts',
        'src/main/report.ts',
        'src/main/reflect.ts',
        'src/main/gadget.ts',
        'src/main/log.ts',
      ],
      exclude: ['src/**/*.test.ts', 'src/core/**/*.testkit.ts', 'src/core/types.ts'],
      reporter: ['text-summary', 'text'],
    },
  },
});

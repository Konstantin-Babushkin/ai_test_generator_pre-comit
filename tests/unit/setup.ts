import { vi } from 'vitest';

vi.mock('quasar', () => ({
  useQuasar: () => ({}),
}));

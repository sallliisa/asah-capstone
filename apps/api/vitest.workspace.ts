import { configDefaults, defineWorkspace } from 'vitest/config'

const mockedSpecs = [
  'src/routes/[(]authenticated[)]/pi/*.spec.ts',
  'src/routes/[(]authenticated[)]/notifications/notifications.routes.spec.ts',
  'src/__tests__/files.spec.ts',
  'src/storage/uploads.spec.ts',
  'src/routes/[(]authenticated[)]/users/users.compensation.spec.ts',
]

export default defineWorkspace([
  {
    test: {
      name: 'shared',
      testTimeout: 15000,
      pool: 'threads',
      poolOptions: { threads: { singleThread: true, isolate: false } },
      exclude: [...configDefaults.exclude, ...mockedSpecs],
    },
  },
  {
    test: {
      name: 'isolated',
      testTimeout: 15000,
      pool: 'threads',
      isolate: true,
      include: mockedSpecs,
    },
  },
])

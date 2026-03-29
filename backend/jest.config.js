module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': [
      'ts-jest',
      {
        tsconfig: 'tsconfig.json',
      },
    ],
  },
  collectCoverageFrom: [
    '**/*.(t|j)s',
    // Exclude standard infrastructure files (NestJS best practice)
    '!**/*.module.ts',          // Module configurations (DI setup)
    '!main.ts',                  // Bootstrap file
    '!database/migrations/*.ts', // Database migrations (DDL)
    '!**/*.spec.ts',             // Test files themselves
    '!**/*.interface.ts',        // TypeScript interfaces (no runtime code)
  ],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^uuid$': require.resolve('uuid'),
  },
};
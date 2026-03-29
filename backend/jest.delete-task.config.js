module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: 'delete-task\\.use-case\\.spec\\.ts$',
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  collectCoverageFrom: [],
  coverageDirectory: '../coverage',
  moduleNameMapper: {
    '^uuid$': require.resolve('uuid'),
  },
  maxWorkers: 1,
};

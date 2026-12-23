export default {
  testEnvironment: 'jsdom',
  // Babel is configured here, not in a babel.config file, so it only affects Jest.
  transform: {
    '\\.[jt]sx?$': [
      'babel-jest',
      {
        presets: [
          ['@babel/preset-env', { targets: { node: 'current' } }],
          ['@babel/preset-react', { runtime: 'automatic' }],
        ],
      },
    ],
  },
  moduleNameMapper: {
    '\\.css$': '<rootDir>/tests/styleMock.js',
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
};

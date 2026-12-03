module.exports = {
    // allure-jest пишет результаты для Allure-отчёта (публикуется на GitHub Pages)
    testEnvironment: 'allure-jest/node',
    testEnvironmentOptions: { resultsDir: 'allure-results' },
    testMatch: ['<rootDir>/tests/**/*.test.js'],
    testTimeout: 30000,
    reporters: [
        'default',
        // JUnit XML — для сводки на странице запуска в GitHub Actions
        ['jest-junit', { outputDirectory: 'test-results', outputName: 'api-junit.xml', titleTemplate: '{title}' }],
    ],
};

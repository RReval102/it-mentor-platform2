// Jest запускается с флагом --experimental-vm-modules (см. "test" в package.json).
// Драйвер MongoDB 7.6+ подгружает модуль os через динамический import, а в песочнице
// Jest без этого флага такой import не работает. Тогда драйвер отправляет пустые метаданные
// клиента, и сервер отвечает: "Missing required sub-document 'driver'" (тикет NODE-7832).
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

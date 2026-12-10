const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests',

    fullyParallel: false,
    workers: 1,
    retries: 0,

    reporter: [
        ['list'],
        ['html', { open: 'never' }]
    ],

    use: {
        baseURL: 'http://127.0.0.1:8080',
        browserName: 'chromium',
        headless: true,
        deviceScaleFactor: 1,
        colorScheme: 'light',
        reducedMotion: 'reduce',
        locale: 'bs-BA',
        timezoneId: 'Europe/Sarajevo'
    },

    expect: {
        toHaveScreenshot: {
            animations: 'disabled',
            caret: 'hide',
            fullPage: true,
            maxDiffPixels: 0,
            threshold: 0
        }
    },

    projects: [
        {
            name: 'desktop',
            use: {
                viewport: { width: 1920, height: 1080 }
            }
        },
        {
            name: 'tablet',
            use: {
                viewport: { width: 768, height: 1024 }
            }
        },
        {
            name: 'mobile',
            use: {
                viewport: { width: 375, height: 812 }
            }
        }
    ],

    webServer: {
        command: 'node node_modules/http-server/bin/http-server . -a 127.0.0.1 -p 8080 -c-1',
        url: 'http://127.0.0.1:8080/index.html',
        reuseExistingServer: false,
        timeout: 30000
    }
});
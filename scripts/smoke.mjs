import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

// Smoke-прогон по dev-серверу проекта (порт 5173) — подключается ТОЛЬКО к рабочему серверу.
// Запуск: npm run smoke (после `npm i -D @playwright/test && npx playwright install chromium`).
// Не запускать до установки playwright пользователем (голый node упадёт на импорте).
// Собирает: screenshot каждой страницы в smoke/<name>.png, консоль-ошибки/спам-ворнинги
// (page.on('console') + page.on('pageerror')), пишет smoke/report.json.

const PORT = 5173
const BASE = `http://localhost:${PORT}`
const SEED_KEY = 'stagnation-player'
// RequireAuth (этап а) проверяет только НАЛИЧИЕ ключа — минимального JSON хватит для гейта.
const SEED_VALUE = JSON.stringify({ location: 'МетроДепо', mapPosition: null, mutants: [] })

const ROUTES = [
    { path: '/', name: 'landing' },
    { path: '/login', name: 'login' },
    { path: '/register', name: 'register' },
    { path: '/game', name: 'game', game: true },
    { path: '/map', name: 'map', game: true },
    { path: '/trade', name: 'trade', game: true },
    { path: '/profile', name: 'profile', game: true },
    { path: '/combat/1', name: 'combat', game: true },
]

const spamNeedles = ['Encountered two children', 'with the same key', 'Warning:', 'duplicate']

function isSpam(msg) {
    return spamNeedles.some((n) => msg.includes(n))
}

async function main() {
    const smokeDir = path.resolve(import.meta.dirname, '..', 'smoke')
    await mkdir(smokeDir, { recursive: true })

    const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'] })
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, ignoreHTTPSErrors: true })

    const report = { routes: [], consoleErrors: [], spamWarnings: [] }

    page.on('pageerror', (err) => {
        report.consoleErrors.push(`pageerror: ${err && err.message ? err.message : String(err)}`)
    })
    page.on('console', (msg) => {
        if (msg.type() === 'error') {
            const text = msg.text() ?? String(msg)
            if (isSpam(text)) report.spamWarnings.push(text)
            else report.consoleErrors.push(`console.error: ${text}`)
        }
    })

    for (const route of ROUTES) {
        if (route.game) {
            await page.goto(`${BASE}/game`, { waitUntil: 'load', timeout: 15000 }).catch(() => {})
            await page.evaluate(([k, v]) => { window.localStorage.setItem(k, v) }, [SEED_KEY, SEED_VALUE])
            // сидируем ДО перехода на игровой маршрут (иначе RequireAuth редиректит /login)
        }
        const url = `${BASE}${route.path}`
        const resp = await page.goto(url, { waitUntil: 'load', timeout: 15000 }).catch((e) => ({ status: () => -1, url: String(e) }))
        const status = typeof resp?.status === 'function' ? resp.status() : -1
        await page.waitForTimeout(1200)
        const shot = path.join(smokeDir, `${route.name}.png`)
        await page.screenshot({ path: shot, fullPage: false }).catch(() => {})
        report.routes.push({ name: route.name, path: route.path, status, finalUrl: page.url(), screenshot: shot })
    }

    await browser.close()

    await writeFile(path.join(smokeDir, 'report.json'), JSON.stringify(report, null, 2), 'utf8')
    console.log('SMOKE DONE')
    console.log(JSON.stringify(report, null, 2))
    if (report.consoleErrors.length || report.spamWarnings.length) {
        process.exitCode = 1
    }
}

main().catch((e) => {
    console.error('SMOKE FATAL', e)
    process.exitCode = 1
})
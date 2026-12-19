// /debug — dev-страница отладки. В production App редиректит /debug → /game
// (process.env.NODE_ENV !== 'production' → redirect /game; в Vite используем import.meta.env.PROD).
// Сам DebugPanel рендерится в каркасе GameLayout (всегда), здесь — только страница без «Назад».
export default function DebugPage() {
    return (
        <section>
            <h2>Debug</h2>
            <p>Живой срез характеристик/показателей — в панели отладки (GameLayout).</p>
        </section>
    )
}
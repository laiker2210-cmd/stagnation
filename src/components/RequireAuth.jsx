import { Navigate, useLocation } from 'react-router-dom'

// Ключ игрового стейта в localStorage (этап (а)). На этапе (в) меняется ТОЛЬКО источник
// проверки: локальный ключ → GET /api/v1/auth/me (сессионная httpOnly cookie).
const STORAGE_KEY = 'stagnation-player'

// Проверка «есть ли живой вход». Этап (а): наличие игрового стейта в localStorage.
// Вынесена отдельно, чтобы на этапе (в) заменить только её реализацию.
function hasSession() {
    try {
        return Boolean(localStorage.getItem(STORAGE_KEY))
    } catch {
        return false
    }
}

// Защищённый маршрут: без входа — редирект на /login с сохранением from,
// чтобы после логина вернуть пользователя на исходную страницу.
export default function RequireAuth({ children }) {
    const location = useLocation()

    if (!hasSession()) {
        return <Navigate to="/login" replace state={{ from: location }} />
    }

    return children
}
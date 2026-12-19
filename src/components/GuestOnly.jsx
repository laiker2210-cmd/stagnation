import { Navigate, useLocation } from 'react-router-dom'

// Гостевой фильтр для публичных страниц (/, /login, /register): уже «вошедший»
// (есть игровой стейт в localStorage — этап (а)) редиректится на /game.
const STORAGE_KEY = 'stagnation-player'

function hasSession() {
    try {
        return Boolean(localStorage.getItem(STORAGE_KEY))
    } catch {
        return false
    }
}

export default function GuestOnly({ children }) {
    const location = useLocation()

    if (hasSession()) {
        return <Navigate to="/game" replace state={{ from: location }} />
    }

    return children
}
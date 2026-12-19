import { createContext, useContext } from 'react'

// Контекст игровых действий, вычисляемых в GameLayout (общий каркас игровых страниц).
// Страницы получают movePlayer / changeLocation / мутантов / timeLabel / moving
// без прокидывания пропсов через <Outlet/> вручную.
const GameContext = createContext(null)

export function useGame() {
    return useContext(GameContext)
}

export { GameContext }
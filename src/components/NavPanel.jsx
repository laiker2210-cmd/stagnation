import { memo } from 'react'
import { NavLink } from 'react-router-dom'
import styles from '@/styles/components/navpanel.module.scss'
import { HomeIcon, PersonIcon, PdaIcon, BackpackIcon, MenuIcon } from './icons/NavIcons'

// Панель навигации (раздел 1.1): Дом, Персонаж, PDA, Рюкзак, Меню.
// NAV → список {path, label, icon}; клик → navigate(path) (вместо openScreen(id)).
// Активное состояние — NavLink с классом active (как раньше activeScreen===id).
// Выбор аватара — секция внутри /profile (итерация 2), отдельной кнопки «Аватар» нет
// (было дублем ключа /profile и спамом React-ключей). «Дом» — NavLink с end-пропом.
const NAV = [
    { path: '/game', label: 'Дом', icon: HomeIcon, end: true },
    { path: '/profile', label: 'Персонаж', icon: PersonIcon },
    { path: '/pda', label: 'PDA', icon: PdaIcon },
    { path: '/backpack', label: 'Рюкзак', icon: BackpackIcon },
    { path: '/menu', label: 'Меню', icon: MenuIcon },
]

// memo: GameLayout ре-рендерится раз в секунду (timeLabel), NavPanel от этого не должен
// перерендериваться.
export default memo(function NavPanel() {
    return (
        <nav className={styles.nav}>
            {NAV.map((item) => (
                <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
                >
                    <item.icon className={styles.icon} />
                    <span className={styles.label}>{item.label}</span>
                </NavLink>
            ))}
        </nav>
    )
})

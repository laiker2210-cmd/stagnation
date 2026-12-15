import styles from '@/styles/components/navpanel.module.scss';

// Панель навигации (раздел 1.1): Дом, Персонаж, PDA, Рюкзак, Меню.
const NAV = [
    { id: 'location', label: 'Дом' },
    { id: 'avatar', label: 'Персонаж' },
    { id: 'pda', label: 'PDA' },
    { id: 'backpack', label: 'Рюкзак' },
    { id: 'menu', label: 'Меню' },
];

export default function NavPanel({ onOpenScreen, activeScreen = 'location' }) {
    return (
        <nav className={styles.nav}>
            {NAV.map((item) => (
                <button
                    key={item.id}
                    type="button"
                    className={`${styles.item} ${activeScreen === item.id ? styles.active : ''}`}
                    onClick={() => onOpenScreen(item.id)}
                >
                    {item.label}
                </button>
            ))}
        </nav>
    );
}

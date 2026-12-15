import { useState, useEffect } from 'react';
import { ONLINE_MAX, ONLINE_MIN, ONLINE_MAX_RANGE } from '@/data/constants';
import styles from '@/styles/components/login.module.scss';

export default function LoginFrame({ onOpenRegister, onLogin }) {
    const [online, setOnline] = useState(127);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            setOnline((prev) => {
                const delta = Math.random() > 0.5 ? 1 : -1;
                return Math.max(ONLINE_MIN, Math.min(ONLINE_MAX_RANGE, prev + delta));
            });
        }, 7000);
        return () => clearInterval(interval);
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        const email = e.target.email.value;
        const password = e.target.password.value;
        if (!email || !password) {
            alert('Заполните все поля');
            return;
        }
        setIsLoading(true);
        try {
            await onLogin?.();
        } finally {
            setTimeout(() => setIsLoading(false), 800);
        }
    };

    return (
        <div className={styles.loginFrame}>
            <div className={styles.loginInner}>
                <div className={styles.formTitle}>Вход в мир Стагнации</div>
                <form onSubmit={handleLogin}>
                    <input type="email" name="email" placeholder="Email" required className={styles.input} />
                    <input type="password" name="password" placeholder="Пароль" required className={styles.input} />
                    <button
                        type="button"
                        className={styles.forgot}
                        onClick={() => alert('Восстановление в разработке')}
                    >
                        Забыли пароль?
                    </button>
                    <button type="submit" className={`${styles.btnPrimary} ${isLoading ? styles.loading : ''}`} disabled={isLoading}>
                        {isLoading ? 'Вход...' : 'Вход в игру'}
                    </button>
                </form>
                <button className={styles.btnSecondary} onClick={onOpenRegister}>Регистрация</button>
                <div className={styles.online}>
                    Онлайн: <span className={styles.count}>{online}</span> / {ONLINE_MAX}
                </div>
            </div>
        </div>
    );
}
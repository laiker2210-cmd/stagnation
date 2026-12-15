import styles from '@/styles/components/vitalbar.module.scss';

// Общий компонент прогресс-бара для жизненных показателей.
export default function VitalBar({ item, className = '' }) {
    const { label, value, max, color = '#e74c3c' } = item;
    const pct = Math.max(0, Math.min(100, (value / max) * 100));

    return (
        <div className={`${styles.bar} ${className}`} title={label}>
            <span className={styles.label}>{label}</span>
            <div className={styles.track}>
                <div className={styles.fill} style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}dd, ${color})` }} />
            </div>
            <span className={styles.value}>
                {value}/{max}
            </span>
        </div>
    );
}

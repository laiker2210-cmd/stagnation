import { SCAN_ACTIONS } from '@/data/pda';
import { stub } from '@/utils';
import styles from '@/styles/components/actionbar.module.scss';

// Панель действий под изображением (раздел 1.1):
// Бар, Компас, Бинокль, Скрещённые мечи.
export default function ActionBar() {
    return (
        <div className={styles.bar}>
            {SCAN_ACTIONS.map((action) => (
                <button
                    key={action.id}
                    type="button"
                    className={styles.action}
                    onClick={() => stub(action.label)}
                >
                    {action.label}
                </button>
            ))}
        </div>
    );
}

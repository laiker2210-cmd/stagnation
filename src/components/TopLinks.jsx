import { Fragment } from 'react';
import { TABS } from '@/data/tabs';
import styles from '@/styles/components/topLinks.module.scss';

export default function TopLinks({ onOpenMain }) {
    return (
        <div className={styles.topLinks}>
            {TABS.map((tab, i) => (
                <Fragment key={tab.id}>
                    {i > 0 && <span className={styles.separator}> • </span>}
                    <button
                        type="button"
                        className={styles.link}
                        onClick={() => onOpenMain(tab.id)}
                    >
                        {tab.label}
                    </button>
                </Fragment>
            ))}
        </div>
    );
}
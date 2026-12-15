import { historyContent } from '@/data/history';
import { agreementContent } from '@/data/agreement';
import { updatesContent } from '@/data/updates';
import { TABS } from '@/data/tabs';
import Modal from './Modal';
import styles from '@/styles/components/modal.module.scss';

function renderContent(content) {
    return content.map((item, idx) => {
        if (item.type === 'h2') return <h2 key={idx}>{item.text}</h2>;
        if (item.type === 'h3') return <h3 key={idx}>{item.text}</h3>;
        if (item.type === 'p') {
            return item.bold ? <p key={idx}><strong>{item.text}</strong></p> : <p key={idx}>{item.text}</p>;
        }
        if (item.type === 'ul') {
            return (
                <ul key={idx}>
                    {item.items.map((li, i) => (
                        <li key={i}>
                            {li.bold ? <><strong>{li.bold}</strong>{li.text}</> : li.text}
                        </li>
                    ))}
                </ul>
            );
        }
        return null;
    });
}

const CONTENT_BY_TAB = {
    history: historyContent,
    updates: updatesContent,
    agreement: agreementContent,
};

export default function MainModal({ isOpen, activeTab, onClose, onChangeTab }) {
    if (!isOpen) return null;

    return (
        <Modal onClose={onClose}>
            <div className={styles.tabs}>
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        className={`${styles.tab} ${activeTab === tab.id ? styles.active : ''}`}
                        onClick={() => onChangeTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className={styles.body}>
                {renderContent(CONTENT_BY_TAB[activeTab] || [])}
            </div>
        </Modal>
    );
}
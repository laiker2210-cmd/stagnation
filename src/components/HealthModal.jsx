import { usePlayer } from '@/store/playerStore';
import { deriveVitals } from '@/data/indicators';
import VitalBar from './VitalBar';
import Modal from './Modal';
import styles from '@/styles/components/health.module.scss';

// Здоровье и жизненные показатели (раздел 4).
const ORDER = ['health', 'stamina', 'hunger', 'thirst', 'radiation', 'biohazard'];

export default function HealthModal({ onClose }) {
    const { state } = usePlayer();
    const vitals = deriveVitals(state.appliedStats, state.vitals);

    return (
        <Modal onClose={onClose} contentClassName={`${styles.content} modal-standard`}>
            <h2 className={styles.title}>Здоровье и показатели</h2>
            <div className={styles.items}>
                {ORDER.map((key) => (
                    <VitalBar key={key} item={vitals[key]} className={styles.item} />
                ))}
            </div>
            <p className={styles.note}>
                Здоровье, Голод и Жажда стартуют со 100. Радиация и Биоопасность — с 0.
                При 0 Здоровья, Голода или Жажды и при 100 Радиации или Биоопасности персонаж умирает.
            </p>
        </Modal>
    );
}

import { usePlayer } from '@/store/playerStore';
import { deriveVitals } from '@/data/indicators';
import VitalBar from './VitalBar';
import Modal from './Modal';
import styles from '@/styles/components/health.module.scss';
import modalStyles from '@/styles/components/modal.module.scss';

// Здоровье и жизненные показатели (раздел 4).
const ORDER = ['health', 'stamina', 'hunger', 'thirst', 'radiation', 'biohazard'];

export default function HealthModal({ onClose, page = false }) {
    const { state } = usePlayer();
    const vitals = deriveVitals(state.appliedStats, state.vitals);

    const body = (
        <>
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
        </>
    );

    // 10a ♥ (page-ветка): оверлей затемнения — существующий токен .modal
    // (modal.module.scss:5-13: fixed, rgba(0,0,0,0.93), blur(4px), z $z-modal=100),
    // top: var(--topbar-h) (объявлен на .game: 57 desktop / 100 mobile — факт замера
    // topbar +1px) → покрывает вьюпорт КРОМЕ полосы topbar (♥ остаётся доступен:
    // topbar position:relative z-index 1000 — литерал .nav navpanel.module.scss:19).
    // Клик по затемнению закрывает (onClose → setHealthOpen(false), как у настоящих
    // модалок Modal.jsx:67; клик по окну не всплывает — stopPropagation Modal.jsx:51
    // на обёртке окна). Окно — .modalWindow (fixed в видимой зоне: top var+12,
    // bottom 72+12, max-width 850, max-height зоны, overflow-y:auto). Escape НЕ
    // добавляем (page-ветка Modal.jsx:20 не трогается, п.4). page=false — строка
    // байт-в-байт сегодняшняя, ветка настоящих модалок не меняется (п.5).
    if (page) {
        return (
            <div className={`${modalStyles.modal} ${modalStyles.modalOverlay}`} onClick={onClose}>
                <Modal onClose={onClose} page={page} contentClassName={`${styles.content} ${modalStyles.modalWindow}`}>
                    {body}
                </Modal>
            </div>
        );
    }

    return (
        <Modal onClose={onClose} page={page} contentClassName={`${styles.content} modal-standard`}>
            {body}
        </Modal>
    );
}

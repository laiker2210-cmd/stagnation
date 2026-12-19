import { classes, CLASS_LEVELS } from '@/data/classes';
import { usePlayer } from '@/store/playerStore';
import Modal from './Modal';
import styles from '@/styles/components/skills.module.scss';

// Навыки выбранного класса (раздел 7). Бонусы показываются для текущего уровня класса.
export default function SkillsModal({ onClose, onBack, page = false }) {
    const { state } = usePlayer();
    const selected = classes.find((c) => c.id === state.selectedClass) || null;
    const classLevel = selected ? state.classLevels[selected.id] ?? 1 : 1;

    return (
        <Modal onClose={onClose} onBack={onBack} page={page} contentClassName={`${styles.content} modal-standard`}>
            <h2 className={styles.title}>Навыки</h2>

            {!selected ? (
                <p className={styles.empty}>Сначала выберите класс в разделе «Класс».</p>
            ) : (
                <>
                    <div className={styles.clsHead}>
                        <span className={styles.clsName}>{selected.name}</span>
                        <span className={styles.clsLevel}>
                            {CLASS_LEVELS[classLevel - 1]} · профиль: {selected.mainStat}
                        </span>
                    </div>
                    <p className={styles.clsDesc}>{selected.description}</p>

                    <ul className={styles.skills}>
                        {selected.skills.map((s) => (
                            <li className={styles.skill} key={s.name}>
                                <div className={styles.skillTop}>
                                    <span className={styles.skillName}>{s.name}</span>
                                    <span className={styles.skillBonus}>
                                        {s.bonus[classLevel - 1]}{s.unit}
                                    </span>
                                </div>
                                <span className={styles.skillEffect}>{s.effect}</span>
                            </li>
                        ))}
                    </ul>

                    <p className={styles.hint}>
                        Текущий уровень: {CLASS_LEVELS[classLevel - 1]}. Повысить класс можно в разделе «Класс».
                    </p>
                </>
            )}
        </Modal>
    );
}

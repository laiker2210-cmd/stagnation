import { MUTANT_BY_ID } from '@/data/mutants';
import Modal from './Modal';
import styles from '@/styles/components/mutantlist.module.scss';

// Модальное окно: список мутантов на текущем секторе
export default function MutantListModal({ mutants, onClose, onAttack, page = false }) {
    return (
        <Modal onClose={onClose} page={page} contentClassName={styles.content}>
            <h2 className={styles.title}>⚠ Мутанты на секторе</h2>

            <div className={styles.list}>
                {mutants.map((mutant, index) => {
                    const mutantData = MUTANT_BY_ID[mutant.mutantId];
                    if (!mutantData) return null;

                    return (
                        <div key={index} className={styles.mutantItem}>
                            <div className={styles.mutantIcon}>
                                <span className={styles.icon}>{mutantData.icon}</span>
                            </div>
                            <div className={styles.mutantInfo}>
                                <div className={styles.mutantName}>{mutantData.name}</div>
                                <div className={styles.mutantStats}>
                                    <span>HP: {mutant.hp}/{mutant.maxHp}</span>
                                    <span>Опыт: +{mutantData.xp}</span>
                                    <span>Урон: {mutantData.damage}</span>
                                </div>
                                <div className={styles.mutantDifficulty}>
                                    {mutantData.difficulty === 'easy' && 'Лёгкий'}
                                    {mutantData.difficulty === 'medium' && 'Средний'}
                                    {mutantData.difficulty === 'hard' && 'Тяжёлый'}
                                    {mutantData.difficulty === 'boss' && 'БОСС'}
                                </div>
                            </div>
                            <button
                                type="button"
                                className={styles.attackBtn}
                                onClick={() => onAttack(mutant)}
                            >
                                Напасть
                            </button>
                        </div>
                    );
                })}
            </div>

            <button type="button" className={styles.closeBtn} onClick={onClose}>
                Отойти
            </button>
        </Modal>
    );
}

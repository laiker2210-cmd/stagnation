import { useRef } from 'react';
import { BASE_AVATARS } from '@/data/avatars';
import { usePlayer } from '@/store/playerStore';
import Modal from './Modal';
import Avatar from './Avatar';
import styles from '@/styles/components/avatarmodal.module.scss';
import panelStyles from '@/styles/components/pagepanel.module.scss';

// Выбор аватара: загрузка своего изображения (3:4) или один из 20 базовых.
export default function AvatarModal({ onClose, onBack, page = false }) {
    const { state, update } = usePlayer();
    const fileRef = useRef(null);

    const handleFile = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => update({ avatar: { type: 'custom', src: reader.result } });
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    return (
        <Modal onClose={onClose} onBack={onBack} page={page} contentClassName={page ? `${panelStyles.pagePanel}` : `${styles.content} modal-standard`}>
            <h2 className={styles.title}>Аватар</h2>

            <div className={styles.current}>
                <Avatar avatar={state.avatar} />
                <p className={styles.reco}>Рекомендуемый размер 360×480 (3:4), формат PNG/JPG.</p>
            </div>

            <section className={styles.section}>
                <h3 className={styles.subtitle}>Загрузить изображение</h3>
                <label className={styles.fileLabel}>
                    Выбрать файл
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className={styles.file}
                        onChange={handleFile}
                    />
                </label>
            </section>

            <section className={styles.section}>
                <h3 className={styles.subtitle}>Базовые изображения (6)</h3>
                <div className={styles.grid}>
                    {BASE_AVATARS.map((a) => (
                        <button
                            key={a.id}
                            type="button"
                            className={`${styles.cell} ${state.avatar?.src === a.src ? styles.active : ''}`}
                            onClick={() => update({ avatar: { type: 'base', src: a.src } })}
                            title={`Аватар ${a.number}`}
                        >
                            <span className={styles.fallback}>{a.number}</span>
                            <img
                                src={a.src}
                                alt={`Аватар ${a.number}`}
                                loading="lazy"
                            />
                            <span className={styles.num}>{a.number}</span>
                        </button>
                    ))}
                </div>
            </section>
        </Modal>
    );
}
import { useState } from 'react';
import styles from '@/styles/components/avatar.module.scss';

// Отображение аватара с пропорцией 3:4 и fallback-заглушкой.
export default function Avatar({ avatar, className = '' }) {
    const [failedSrc, setFailedSrc] = useState(null);
    const src = avatar?.src;

    const showImage = Boolean(src) && failedSrc !== src;

    return (
        <div className={`${styles.box} ${className}`}>
            {showImage ? (
                <img
                    src={src}
                    alt="Аватар"
                    className={styles.img}
                    onError={() => setFailedSrc(src)}
                />
            ) : (
                <span className={styles.placeholder}>аватар</span>
            )}
        </div>
    );
}
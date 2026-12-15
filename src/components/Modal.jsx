import { useEffect, useRef } from 'react';
import styles from '@/styles/components/modal.module.scss';

export default function Modal({ onClose, onBack, children, contentClassName = '', disableClose = false }) {
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        if (!disableClose) {
            const handleKeyDown = (e) => {
                if (e.key === 'Escape') onCloseRef.current();
            };
            document.addEventListener('keydown', handleKeyDown);

            return () => {
                document.body.style.overflow = prevOverflow;
                document.removeEventListener('keydown', handleKeyDown);
            };
        }

        return () => {
            document.body.style.overflow = prevOverflow;
        };
    }, [disableClose]);

    return (
        <div className={styles.modal} role="dialog" aria-modal="true" onClick={disableClose ? undefined : onClose}>
            <div
                className={`${styles.content} ${contentClassName}`}
                onClick={(e) => e.stopPropagation()}
            >
                {!disableClose && onBack && (
                    <button type="button" className={styles.back} onClick={onBack} aria-label="Назад">
                        ←
                    </button>
                )}
                {!disableClose && (
                    <button type="button" className={styles.close} onClick={onClose} aria-label="Закрыть">
                        ×
                    </button>
                )}
                {children}
            </div>
        </div>
    );
}
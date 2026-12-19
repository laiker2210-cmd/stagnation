import { useEffect, useRef } from 'react';
import styles from '@/styles/components/modal.module.scss';
import panelStyles from '@/styles/components/pagepanel.module.scss';

// Модальное окно и «страница» внутри GameLayout (итерация 8i).
// Проп pageNav (по умолчанию true) включает кнопки «Назад»/«Закрыть» в ветке page.
// Страницы профиля (/profile) и торговца (/trade) передают pageNav={false} — их «←» и «×» не рендерятся.
// Пикер аватара (/profile/avatar) и прочие page-модалки pageNav не передают — поведение по умолчанию, кнопки остаются.
// Ветка без page (настоящая модалка: оверлей, body-скролл, Escape) не менялась — крестик/стрелка по-прежнему по !disableClose.
export default function Modal({ onClose, onBack, children, contentClassName = '', disableClose = false, page = false, pageNav = true }) {
    const onCloseRef = useRef(onClose)

    useEffect(() => {
        onCloseRef.current = onClose
    }, [onClose])

    useEffect(() => {
        // Режим «страницы» (итерация 2): оверлея нет — body не блокируем, Escape не слушаем.
        // Хуки вызываются всегда (порядок стабилен — react-hooks/rules-of-hooks); ранняя ветка
        // `if (page)` стоит ПОСЛЕ хуков, а блокировка body/esc гасится здесь по `page`.
        if (page) return () => {}

        const prevOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        if (!disableClose) {
            const handleKeyDown = (e) => {
                if (e.key === 'Escape') onCloseRef.current()
            }
            document.addEventListener('keydown', handleKeyDown)

            return () => {
                document.body.style.overflow = prevOverflow
                document.removeEventListener('keydown', handleKeyDown)
            }
        }

        return () => {
            document.body.style.overflow = prevOverflow
        }
    }, [disableClose, page])

    // Режим «страницы» (итерации 2–3, 8i): оверлея и подложки нет, body не блокируем, Escape не слушаем
    // (хуки выше вызываются всегда — react-hooks/rules-of-hooks; блокировка body/esc гасится по `page`).
    // Кнопки «Назад»/«Закрыть» рендерятся ТОЛЬКО при pageNav && !disableClose (итерация 8i):
    // /profile и /trade передают pageNav={false} и остаются без «←»/«×»; /profile/avatar pageNav не передаёт
    // (по умолчанию true) — «Назад» остаётся. Обёртка контента с contentClassName (стили «окна» — modal-standard)
    // сохраняется, чтобы бывшая модалка рендерилась инлайн с прежним видом окна, а не сырыми детьми без стилей.
    if (page) {
        return (
            <div className={`${styles.content} ${contentClassName}${pageNav && !disableClose ? ` ${panelStyles.pagePanelNav}` : ''}`} onClick={(e) => e.stopPropagation()}>
                {pageNav && !disableClose && onBack && (
                    <button type="button" className={styles.back} onClick={onBack} aria-label="Назад">
                        ←
                    </button>
                )}
                {pageNav && !disableClose && (
                    <button type="button" className={styles.close} onClick={onClose} aria-label="Закрыть">
                        ×
                    </button>
                )}
                {children}
            </div>
        )
    }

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
import { useEffect, useMemo, useRef, useState } from 'react'
import styles from '@/styles/components/chatpanel.module.scss'

// Живой чат станции (секция .center, между .stationActions и footer).
// Верх: переключатель канала (Общий / Чат ГП / Чат Фракций / Торговый).
// Ниже: окно вывода сообщений (пагинация, новое сверху); панель пагинации;
// в самом низу ряд — смайлик (открывает пикер смайлов в потоке под рядом ввода),
// окно ввода (защита от скриптов), правее «отправить», самой последней —
// закрытый глаз (скрыть чат → открытый глаз / развернуть; пикер тоже закрывается).

const CHANNELS = [
    { id: 'general', label: 'Общий' },
    { id: 'gp', label: 'Чат ГП' },
    { id: 'faction', label: 'Чат Фракций' },
    { id: 'trade', label: 'Торговый' },
]

const PAGE_SIZE = 10

const SEED = {
    general: [
        { from: 'Система', text: 'Добро пожаловать в Общий чат станции.' },
        { from: 'МетроДепо', text: 'Кто идёт в окрестности — сбор у ворот.' },
        { from: 'Рынок', text: 'Патроны 9мм есть у кого? Меняю на фильтры.' },
        { from: 'ГП', text: 'Тоннель 04 закрыт до утра, обход через 02.' },
        { from: 'Система', text: 'Обновление: штаб в 20:00.' },
        { from: 'МетроДепо', text: 'Бар работает до полуночи.' },
        { from: 'Фракция', text: 'Приём заявок на вступление открыт.' },
        { from: 'Рынок', text: 'Дробь 12к — 3 пачки за аптечку.' },
        { from: 'ГП', text: 'Смена караула у камеры хранения.' },
        { from: 'Система', text: 'Напоминание: не забывайте воду.' },
        { from: 'МетроДепо', text: 'Кто на вылазку — патроны с собой.' },
        { from: 'Рынок', text: 'Крышки есть, пишите в Торговый.' },
        { from: 'Фракция', text: 'Собрание штаба в 20:00.' },
        { from: 'ГП', text: 'Дежурный наряд на тоннель 04.' },
        { from: 'Система', text: 'Каналы: Общий / ГП / Фракции / Торговый.' },
        { from: 'МетроДепо', text: 'Вода в кулере у НПС.' },
        { from: 'Рынок', text: 'Батарейки для ПДА — обмен.' },
        { from: 'Фракция', text: 'Патруль юго-восточного сектора.' },
        { from: 'ГП', text: 'Склад рационов пополнен.' },
        { from: 'Система', text: 'Удачной вылазки, жители.' },
        { from: 'МетроДепо', text: 'Свет на перроне моргает — гляньте.' },
        { from: 'Рынок', text: 'Фильтры 2 шт. за карту тоннелей.' },
        { from: 'Фракция', text: 'Рекруты — к вербовщику у штаба.' },
    ],
    gp: [
        { from: 'ГП', text: 'Дежурный наряд на тоннель 04.' },
        { from: 'ГП', text: 'Караул у камеры хранения сменился.' },
        { from: 'ГП', text: 'Обход сектора 7 в 18:00.' },
    ],
    faction: [
        { from: 'Фракция', text: 'Собрание штаба в 20:00.' },
        { from: 'Фракция', text: 'Приём заявок открыт.' },
        { from: 'Фракция', text: 'Патруль ЮВ сектора.' },
    ],
    trade: [
        { from: 'Рынок', text: 'Патроны 9мм — обмен на фильтры.' },
        { from: 'Рынок', text: 'Батарейки для ПДА.' },
        { from: 'Рынок', text: 'Крышки за карту тоннелей.' },
    ],
}

const EMOJIS = [
    '😀', '😁', '😂', '😢', '😭', '😡', '😱', '👋',
    '👍', '👎', '🔥', '💀', '🔫', '💊', '🛡️', '⚙️',
    '🐀', '📦', '🪙', '🗝️', '🍷', '🚪',
]

    

// Защита от введения скриптов: вырезаем теги и опасные схемы/обработчики. НЕ трогать (итерация 5).
function sanitize(raw) {
    if (typeof raw !== 'string') return ''
    return raw
        .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, ' ')
        .replace(/javascript\s*:/gi, ' ')
        .replace(/\bon\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim()
}

export const SmileIcon = ({ className = '' }) => (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14s1.5 1.5 4 1.5 4-1.5 4-1.5" />
        <path d="M9 9l2 2 4-4" />
    </svg>
)



export const SendIcon = ({ className = '' }) => (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 2l-7 20-4-9-9-4 20-7z" />
        <line x1="22" y1="2" x2="15" y2="9" />
    </svg>
)

export const EyeOpenIcon = ({ className = '' }) => (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
)

export const EyeClosedIcon = ({ className = '' }) => (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <line x1="3" y1="12" x2="21" y2="12" />
    </svg>
)


    export default function ChatPanel() {
    const [channel, setChannel] = useState('general')
    const [messages, setMessages] = useState(() => ({ ...SEED }))
    const [draft, setDraft] = useState('')
    const [open, setOpen] = useState(true)
    const [pickerOpen, setPickerOpen] = useState(false)
    const [page, setPage] = useState(1)
    const listRef = useRef(null)
    const inputRef = useRef(null)

    const onSend = () => {
        const clean = sanitize(draft)
        if (!clean) return
        // Новое сообщение — в начало массива (newest-first). Храним полный массив в стейте,
        // в DOM режем постранично.
        setMessages((prev) => ({
            ...prev,
            [channel]: [{ from: 'Вы', text: clean }, ...(prev[channel] || [])],
        }))
        setDraft('')
        setPage(1)
    }

    const onKey = (e) => {
        if (e.key === 'Enter') onSend()
    }

    const pickEmoji = (emoji) => {
        setDraft((d) => d + emoji)
        if (inputRef.current) {
            inputRef.current.focus()
            const end = draft.length + emoji.length
            inputRef.current.setSelectionRange(end, end)
        }
    }

    const togglePicker = () => setPickerOpen((p) => !p)
    const closePicker = () => setPickerOpen(false)

    // Полный массив канала — newest-first (новое всегда первым). В DOM — только страница PAGE_SIZE.

    // Смена канала и новое сообщение → страница 1 делаются в обработчиках (без setState в эффектах).
    // Полный массив канала — newest-first (новое всегда первым). В DOM — только страница PAGE_SIZE.
    const arr = useMemo(() => messages[channel] || [], [messages, channel])
    const totalPages = useMemo(() => Math.max(1, Math.ceil(arr.length / PAGE_SIZE)), [arr])
    const clampedPage = Math.min(Math.max(1, page), totalPages)
    const visible = useMemo(() => {
        const start = (clampedPage - 1) * PAGE_SIZE
        return arr.slice(start, start + PAGE_SIZE)
    }, [arr, clampedPage])

    // Скролл окна вывода в начало (к самым новым) при смене страницы / появлении сообщения.
    useEffect(() => {
        if (listRef.current) listRef.current.scrollTop = 0
    }, [clampedPage, arr.length])

    const prevDisabled = clampedPage <= 1
    const nextDisabled = clampedPage >= totalPages

    return (
        <div className={`${styles.chat} ${open ? '' : styles.collapsed}`}>
            <div className={`${styles.selector} ${styles.card}`}>
                {CHANNELS.map((c) => (
                    <button
                        key={c.id}
                        type="button"
                        className={`${styles.chanBtn}${channel === c.id ? ` ${styles.active}` : ''}`}
                        onClick={() => { setChannel(c.id); setPage(1) }}
                    >
                        {c.label}
                    </button>
                ))}
            </div>

            <div ref={listRef} className={`${styles.messages} ${styles.card}`}>
                {visible.map((m, i) => (
                    <div key={(clampedPage - 1) * PAGE_SIZE + i} className={styles.msg}>
                        <span className={styles.msgFrom}>{m.from}:</span>
                        <span className={styles.msgText}>{m.text}</span>
                    </div>
                ))}
            </div>

            <div className={`${styles.pager} ${styles.card}`}>
                <button
                    type="button"
                    className={`${styles.chanBtn}${prevDisabled ? ` ${styles.disabled}` : ''}`}
                    disabled={prevDisabled}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                    ‹ Назад
                </button>
                <span className={styles.pageCount}>стр. {clampedPage} из {totalPages}</span>
                <button
                    type="button"
                    className={`${styles.chanBtn}${nextDisabled ? ` ${styles.disabled}` : ''}`}
                    disabled={nextDisabled}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                    Вперёд ›
                </button>
            </div>

            <div className={`${styles.compose} ${styles.card}`}>
                <button type="button" className={styles.iconBtn} title="Смайлы" onClick={togglePicker}>
                    <SmileIcon />
                </button>
                <input
                    ref={inputRef}
                    type="text"
                    className={styles.input}
                    placeholder="Сообщение…"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={onKey}
                    autoComplete="off"
                />
                <button type="button" className={styles.iconBtn} title="Отправить сообщение" onClick={onSend}>
                    <SendIcon />
                </button>
                <button
                    type="button"
                    className={styles.iconBtn}
                    title={open ? 'Скрыть чат' : 'Показать чат'}
                    onClick={() => { setOpen((o) => !o); closePicker() }}
                >
                    {open ? <EyeClosedIcon /> : <EyeOpenIcon />}
                </button>
            </div>

            {pickerOpen && (
                <div className={`${styles.picker} ${styles.card}`} onClick={closePicker}>
                    {EMOJIS.map((e) => (
                        <button
                            key={e}
                            type="button"
                            className={styles.emojiBtn}
                            onClick={(ev) => { ev.stopPropagation(); pickEmoji(e) }}
                        >
                            {e}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
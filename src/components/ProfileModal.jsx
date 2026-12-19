import { classes, CLASS_LEVELS, factions } from '@/data/classes';
import { statistics } from '@/data/pda';
import { usePlayer } from '@/store/playerStore';
import { formatMoney } from '@/utils/format';
import Modal from './Modal';
import Avatar from './Avatar';
import styles from '@/styles/components/profile.module.scss';
import panelStyles from '@/styles/components/pagepanel.module.scss';

// Профиль игрока (раздел 1.4): аватар, класс, валюта, кнопки переходов, репутация, статистика.
const SECTIONS = [
    { key: 'character', label: 'Характеристики' },
    { key: 'class', label: 'Класс' },
    { key: 'skills', label: 'Навыки' },
    { key: 'exit', label: 'Выход' },
];

export default function ProfileModal({
    onClose,
    onBack,
    onOpenCharacter,
    onOpenSkills,
    onOpenClass,
    onOpenAvatar,
    onExit,
    page = false,
    pageNav = true,
}) {
    const { state } = usePlayer();
    const selected = classes.find((c) => c.id === state.selectedClass) || null;
    const classLevel = selected ? state.classLevels[selected.id] ?? 1 : 1;

    const sectionHandlers = {
        character: onOpenCharacter,
        class: onOpenClass,
        skills: onOpenSkills,
        exit: onExit,
    };

    return (
        <Modal onClose={onClose} onBack={onBack} page={page} pageNav={pageNav} contentClassName={page ? `${panelStyles.pagePanel}` : `${styles.content} modal-standard`}>
            <h2 className={styles.title}>Профиль</h2>

            <div className={styles.avatarWrap}>
                <Avatar avatar={state.avatar} />
                <button type="button" className={styles.choose} onClick={onOpenAvatar}>
                    Выбрать изображение (3:4)
                </button>
            </div>

            <div className={styles.grid}>
                <div className={styles.row}>
                    <span className={styles.label}>ID игрока</span>
                    <span className={styles.value}>{state.nick || '—'}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Никнейм</span>
                    <span className={styles.value}>{state.nick || '—'}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Уровень</span>
                    <span className={styles.value}>{state.level}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Ранг</span>
                    <span className={styles.value}>{state.rank}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Опыт</span>
                    <span className={styles.value}>
                        {state.experience} / {state.expToNextLevel}
                    </span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Класс</span>
                    <span className={styles.value}>
                        {selected ? `${selected.name} · ${CLASS_LEVELS[classLevel - 1]}` : '—'}
                    </span>
                </div>
                {selected && (
                    <p className={styles.value}>
                        {selected.description}
                    </p>
                )}
                <div className={styles.row}>
                    <span className={styles.label}>Пол</span>
                    <span className={styles.value}>{state.gender === 'male' ? 'мужской' : state.gender === 'female' ? 'женский' : '—'}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Группировка</span>
                    <span className={styles.value}>{state.grouping ?? '—'}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Звание в группировке</span>
                    <span className={styles.value}>{state.groupingRank ?? '—'}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Репутация игрока</span>
                    <span className={styles.value}>{state.reputation ?? 0}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Статус</span>
                    <span className={styles.value}>{state.status || '—'}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Локация</span>
                    <span className={styles.value}>{state.location}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Дата регистрации</span>
                    <span className={styles.value}>{state.registeredAt}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Чёрные рубли</span>
                    <span className={styles.value}>{formatMoney(state.blackRubles)} ₽</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Жетоны метро (ЖМ)</span>
                    <span className={styles.value}>{state.metroTokens}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Жетоны класса (ЖС)</span>
                    <span className={styles.value}>{state.classTokens}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Жетоны группировки (ЖГ)</span>
                    <span className={styles.value}>{state.groupTokens}</span>
                </div>
            </div>

            <div className={styles.actions}>
                {SECTIONS.map((s) => (
                    <button
                        key={s.key}
                        type="button"
                        className={styles.action}
                        onClick={sectionHandlers[s.key]}
                    >
                        {s.label}
                    </button>
                ))}
            </div>

            <h3 className={styles.blockTitle}>Репутация с фракциями</h3>
            <div className={styles.factions}>
                {factions.map((f) => (
                    <div className={styles.faction} key={f.id}>
                        <span className={styles.factionName}>{f.name}</span>
                        <span
                            className={`${styles.factionRep} ${f.reputation < 0 ? styles.neg : f.reputation > 0 ? styles.pos : ''}`}
                        >
                            {f.reputation}
                        </span>
                    </div>
                ))}
            </div>

            <h3 className={styles.blockTitle}>Статистика</h3>
            <div className={styles.stats}>
                {statistics.map((s) => (
                    <div className={styles.stat} key={s.label}>
                        <span className={styles.statLabel}>{s.label}</span>
                        <span className={styles.statValue}>{s.value}</span>
                    </div>
                ))}
            </div>
        </Modal>
    );
}

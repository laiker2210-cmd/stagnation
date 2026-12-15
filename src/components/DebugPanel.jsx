import { useState } from 'react';
import { usePlayer } from '@/store/playerStore';
import { characteristics } from '@/data/characteristics';
import { deriveVitals, deriveSecondary } from '@/data/indicators';
import styles from '@/styles/components/debugpanel.module.scss';

const LOG_FILTERS = [
    { id: 'all', label: 'Все' },
    { id: 'move', label: 'Движение', match: (msg) => msg.includes('Шаг') },
    { id: 'tick', label: 'Тик', match: (msg) => msg.includes('Тик') },
    { id: 'combat', label: 'Бой', match: (msg) => msg.includes('урон') || msg.includes('повержен') || msg.includes('промах') || msg.includes('уклон') },
    { id: 'loot', label: 'Лут', match: (msg) => msg.includes('Найден предмет') },
];

// Тестовый компонент для анализа: живой срез характеристик, показателей и журнал событий.
export default function DebugPanel() {
    const { state } = usePlayer();
    const [collapsed, setCollapsed] = useState(false);
    const [activeFilter, setActiveFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const vitals = deriveVitals(state.appliedStats, state.vitals);
    const secondary = deriveSecondary(state.appliedStats);
    const fmt = (v) => (typeof v === 'number' ? Number(v.toFixed(2)) : v);

    const filteredLogs = (state.log || []).filter((e) => {
        const filterDef = LOG_FILTERS.find((f) => f.id === activeFilter);
        if (filterDef && filterDef.id !== 'all' && !filterDef.match(e.msg)) return false;
        if (searchQuery && !e.msg.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        return true;
    });

    return (
        <aside className={`${styles.debug} ${collapsed ? styles.collapsed : ''}`}>
            <header className={styles.head}>
                <span className={styles.headTitle}>DEBUG · характеристики и показатели</span>
                <button
                    type="button"
                    className={styles.toggle}
                    onClick={() => setCollapsed((c) => !c)}
                    aria-label={collapsed ? 'Развернуть' : 'Свернуть'}
                >
                    {collapsed ? '＋' : '－'}
                </button>
            </header>

            {!collapsed && (
                <div className={styles.body}>
                    <section className={styles.block}>
                        <h3 className={styles.title}>Характеристики</h3>
                        {characteristics.map((c) => (
                            <div key={c.id} className={styles.row}>
                                <span className={styles.name}>{c.name}</span>
                                <span className={styles.val}>{state.appliedStats?.[c.id] ?? 0}</span>
                            </div>
                        ))}
                    </section>

                    <section className={styles.block}>
                        <h3 className={styles.title}>Жизненные показатели</h3>
                        {Object.entries(vitals).map(([key, v]) => (
                            <div key={key} className={styles.row}>
                                <span className={styles.name}>{v.label}</span>
                                <span className={styles.val}>{v.value}/{v.max}</span>
                            </div>
                        ))}
                    </section>

                    <section className={styles.block}>
                        <h3 className={styles.title}>Вторичные показатели</h3>
                        {Object.entries(secondary).map(([key, v]) => (
                            <div key={key} className={styles.row}>
                                <span className={styles.name}>{v.label}</span>
                                <span className={styles.val}>{fmt(v.value)}</span>
                            </div>
                        ))}
                    </section>

                    <section className={styles.block}>
                        <h3 className={styles.title}>Журнал ({filteredLogs.length} / {state.log?.length ?? 0})</h3>
                        <div className={styles.logFilters}>
                            {LOG_FILTERS.map((f) => (
                                <button
                                    key={f.id}
                                    type="button"
                                    className={`${styles.filterBtn} ${activeFilter === f.id ? styles.active : ''}`}
                                    onClick={() => setActiveFilter(f.id)}
                                >
                                    {f.label}
                                </button>
                            ))}
                            <input
                                type="text"
                                placeholder="Поиск..."
                                className={styles.searchInput}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <ul className={styles.log}>
                            {filteredLogs.map((e, i) => (
                                <li key={i} className={styles.logItem}>
                                    <span className={styles.logTime}>{e.t}</span>
                                    <span className={styles.logMsg}>{e.msg}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            )}
        </aside>
    );
}
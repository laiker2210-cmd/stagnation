import { useState, useRef, useEffect } from 'react';
import { usePlayer } from '@/store/playerStore';
import { MUTANT_BY_ID } from '@/data/mutants';
import { ITEM_BY_ID, AMMO_TYPE_MAP } from '@/data/items';
import Modal from './Modal';
import styles from '@/styles/components/combat.module.scss';

// Кулдауны атаки (мс)
// Случайные значения вынесены из тела рендера (правило react-hooks/purity — H-01).
const COMBAT_NOW_INITIAL = Date.now();
function rollHit(hitChance) {
    return Math.random() * 100 < hitChance;
}
function rollLoot(chance) {
    return Math.random() < chance;
}
function rollDodge(dodgeChance) {
    return Math.random() * 100 < dodgeChance;
}

const ATTACK_COOLDOWNS = {
    melee: 4000,
    pistol: 5000,
    ranged: 6000,
};

export default function CombatModal({ onClose, target, page = false }) {
    const { state, update } = usePlayer();
    const [log, setLog] = useState([]);
    const [combatOver, setCombatOver] = useState(false);
    const [victory, setVictory] = useState(false);
    const [defeat, setDefeat] = useState(false);
    const [mutantHp, setMutantHp] = useState(target?.hp ?? 0);
    const [lastAttackTime, setLastAttackTime] = useState({ melee: 0, pistol: 0, ranged: 0 });
    const [now, setNow] = useState(COMBAT_NOW_INITIAL);
    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, []);

    const mutantRef = useRef(target);
    useEffect(() => {
        mutantRef.current = target;
    }, [target]);

    const mutantData = target ? MUTANT_BY_ID[target.mutantId] : null;
    if (!mutantData) return null;

    // Получаем экипированное оружие
    const getEquippedWeapon = (slot) => {
        const entry = state.equipment?.[slot];
        if (!entry) return null;
        const itemId = typeof entry === 'string' ? entry : entry.itemId;
        const item = ITEM_BY_ID[itemId];
        return { item, entry };
    };

    function addLog(msg) {
        setLog((prev) => [`[${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}] ${msg}`, ...prev].slice(0, 20));
    }

    function canAttack(slotType, cooldownMs) {
        const now = Date.now();
        return (now - lastAttackTime[slotType]) >= cooldownMs;
    }

    function updateCooldown(slotType) {
        setLastAttackTime((prev) => ({ ...prev, [slotType]: Date.now() }));
    }

    function playerAttack(slotType) {
        if (combatOver || defeat) return;

        const cooldown = ATTACK_COOLDOWNS[slotType];
        if (!canAttack(slotType, cooldown)) {
            addLog(`Оружие перезаряжается... (${Math.ceil((cooldown - (now - lastAttackTime[slotType])) / 1000)}с)`);
            return;
        }

        // Расход патронов для пистолета и основного оружия
        if (slotType === 'pistol' || slotType === 'ranged') {
            const slot = slotType === 'pistol' ? 'weaponSide' : 'weaponMain';
            const entry = state.equipment?.[slot];
            if (!entry) {
                addLog(`На слоте ${slot} нет оружия!`);
                return;
            }
            const magCurrent = entry.magCurrent ?? 0;
            if (magCurrent <= 0) {
                addLog(`Нет патронов для ${slot === 'weaponSide' ? 'пистолета' : 'основного оружия'}!`);
                return;
            }
            update((prev) => ({
                equipment: {
                    ...prev.equipment,
                    [slot]: { ...entry, magCurrent: magCurrent - 1 },
                },
            }));
        }

        updateCooldown(slotType);

        const intellect = state.appliedStats.intellect ?? 0;
        const accuracy = state.appliedStats.accuracy ?? 0;

        // Расчёт попадания
        const hitChance = Math.min(95, 60 + accuracy * 1.5 + intellect * 0.5);
        const hit = rollHit(hitChance);

        if (!hit) {
            addLog(`Вы промахнулись по ${mutantData.name}!`);
            return;
        }

        // Расчёт урона
        const strength = state.appliedStats.strength ?? 0;
        const baseDamage = slotType === 'melee' ? 8 : slotType === 'pistol' ? 12 : 15;
        const damage = baseDamage + Math.floor(strength * 0.5);

        const newHp = Math.max(0, mutantHp - damage);
        setMutantHp(newHp);
        addLog(`Вы нанесли ${damage} урона ${mutantData.name} (HP: ${newHp}/${target.maxHp})`);

        if (newHp <= 0) {
            // Мутант убит
            addLog(`${mutantData.name} повержен! +${mutantData.xp} опыта`);
            setVictory(true);
            setCombatOver(true);

            // Обновляем мутанта и опыт
            update((prev) => ({
                mutants: (prev.mutants ?? []).map((m) => m.row === target.row && m.col === target.col ? { ...m, defeated: true, hp: 0 } : m),
                experience: prev.experience + mutantData.xp,
            }));

            // Лут
            mutantData.loot?.forEach((lootItem) => {
                if (rollLoot(lootItem.chance)) {
                    addLog(`Найден предмет: ${lootItem.itemId}`);
                    update((prev) => {
                        const inv = [...prev.inventory];
                        const idx = inv.findIndex((x) => x.itemId === lootItem.itemId);
                        if (idx >= 0) {
                            inv[idx] = { ...inv[idx], qty: inv[idx].qty + 1 };
                        } else {
                            inv.push({ itemId: lootItem.itemId, qty: 1 });
                        }
                        return { inventory: inv };
                    });
                }
            });
        } else {
            // Мутант отвечает
            setTimeout(() => mutantTurn(), 600);
        }
    }

    function mutantTurn() {
        if (defeat || victory) return;

        const agility = state.appliedStats.agility ?? 0;
        const health = state.appliedStats.health ?? 0;

        // Уклонение
        const dodgeChance = Math.min(40, agility * 2);
        const dodged = rollDodge(dodgeChance);

        if (dodged) {
            addLog(`${mutantData.name} атакует, но вы уклонились!`);
            return;
        }

        // Получение урона
        const defense = health * 1.5;
        const damage = Math.max(1, mutantData.damage - Math.floor(defense * 0.1));
        const newPlayerHp = Math.max(0, state.vitals.health - damage);

        addLog(`${mutantData.name} наносит вам ${damage} урона (HP: ${newPlayerHp}/${100 + 6 * health})`);

        // Броня теряет 0.5 прочности за каждый полученный удар
        const armorEntry = state.equipment?.armor;
        const newArmor = armorEntry
            ? { ...armorEntry, condition: Math.max(0, (armorEntry.condition ?? 100) - 0.5) }
            : null;

        update((prev) => ({
            vitals: { ...prev.vitals, health: newPlayerHp },
            equipment: newArmor ? { ...prev.equipment, armor: newArmor } : prev.equipment,
        }));

        if (newPlayerHp <= 0) {
            addLog('Вы погибли...');
            setDefeat(true);
            setCombatOver(true);
        }
    }

    function flee() {
        addLog('Вы сбежали от боя!');
        setCombatOver(true);
        setTimeout(onClose, 500);
    }

    // Собираем информацию об экипировке
    const weaponMain = getEquippedWeapon('weaponMain');
    const weaponSide = getEquippedWeapon('weaponSide');
    const melee = getEquippedWeapon('melee');
    const armor = getEquippedWeapon('armor');

    // Получаем кулдаун для оружия
    function getWeaponCooldown(slotType) {
        const elapsed = now - lastAttackTime[slotType];
        const cooldown = ATTACK_COOLDOWNS[slotType];
        const remaining = Math.max(0, cooldown - elapsed);
        return { canAttack: remaining === 0, remaining };
    }

    // Проверка наличия патронов (melee — всегда true)
    function hasAmmo(slotType) {
        if (slotType === 'melee') return true;
        const slot = slotType === 'pistol' ? 'weaponSide' : 'weaponMain';
        const entry = state.equipment?.[slot];
        return (entry?.magCurrent ?? 0) > 0;
    }

    // Перезарядка: берёт патроны из пачек в инвентаре и заполняет магазин
    function reloadWeapon(slotType) {
        if (combatOver || defeat) return;

        const slot = slotType === 'pistol' ? 'weaponSide' : 'weaponMain';

        let logMsg = null;

        update((prev) => {
            const entry = prev.equipment?.[slot];
            if (!entry) {
                logMsg = `Перезарядка: нет оружия в слоте ${slot}`;
                return prev;
            }

            const itemDef = ITEM_BY_ID[entry.itemId];
            if (!itemDef || itemDef.type !== 'weapon') {
                logMsg = `Перезарядка: слот ${slot} — не оружие`;
                return prev;
            }

            const magSize = itemDef.magSize ?? 0;
            const magCurrent = entry.magCurrent ?? 0;
            if (magCurrent >= magSize) {
                logMsg = `Магазин полон!`;
                return prev;
            }

            const needed = magSize - magCurrent;
            const ammoType = itemDef.ammoType;
            if (!ammoType) {
                logMsg = 'Оружие не использует патроны!';
                return prev;
            }

            const ammoId = AMMO_TYPE_MAP[ammoType];
            if (!ammoId) {
                logMsg = `Патроны ${ammoType} не найдены!`;
                return prev;
            }
            const ammoItem = ITEM_BY_ID[ammoId];
            const packSize = ammoItem?.packSize ?? 1;

            let remaining = needed;
            const newInventory = [...prev.inventory];
            let totalTaken = 0;

            // Берём по одной пачке за раз (packSize патронов)
            for (let i = 0; i < newInventory.length; i++) {
                if (remaining <= 0) break;
                const invItem = newInventory[i];
                if (invItem?.itemId !== ammoItem.id) continue;

                const bulletsInStack = invItem.qty ?? 0;
                if (bulletsInStack <= 0) continue;

                const bulletsToTake = Math.min(packSize, bulletsInStack, remaining);
                newInventory[i] = { ...invItem, qty: bulletsInStack - bulletsToTake };
                remaining -= bulletsToTake;
                totalTaken += bulletsToTake;

                // Если патроны кончились — удаляем
                if (newInventory[i].qty <= 0) {
                    newInventory.splice(i, 1);
                    i--;
                }
            }

            if (totalTaken === 0) {
                logMsg = `Не удалось взять патроны (totalTaken=0)`;
                return prev;
            }

            logMsg = `Перезарядка: +${totalTaken} патронов (${magCurrent + totalTaken}/${magSize})`;

            return {
                inventory: newInventory,
                equipment: {
                    ...prev.equipment,
                    [slot]: { ...entry, magCurrent: magCurrent + totalTaken },
                },
            };
        });

        if (logMsg) addLog(logMsg);
    }

    // Проверка: есть ли патроны нужного калибра в инвентаре
    function hasAmmoInInventory(slotType) {
        const slot = slotType === 'pistol' ? 'weaponSide' : 'weaponMain';
        const entry = state.equipment?.[slot];
        if (!entry) return false;
        const itemDef = ITEM_BY_ID[entry.itemId];
        if (!itemDef || !itemDef.ammoType) return false;
        const ammoId = AMMO_TYPE_MAP[itemDef.ammoType];
        if (!ammoId) return false;
        return (state.inventory?.find((x) => x.itemId === ammoId && (x.qty ?? 0) > 0) ?? null) !== null;
    }

    // Проверка: магазин не полон
    function needsReload(slotType) {
        const slot = slotType === 'pistol' ? 'weaponSide' : 'weaponMain';
        const entry = state.equipment?.[slot];
        if (!entry) return false;
        const itemDef = ITEM_BY_ID[entry.itemId];
        if (!itemDef) return false;
        return (entry.magCurrent ?? 0) < (itemDef.magSize ?? 0);
    }

    // Получить информацию о патронах для отображения
    function getAmmoInfo(slotType) {
        const slot = slotType === 'pistol' ? 'weaponSide' : 'weaponMain';
        const entry = state.equipment?.[slot];
        if (!entry) return null;
        const itemDef = ITEM_BY_ID[entry.itemId];
        if (!itemDef || !itemDef.ammoType) return null;
        const ammoId = AMMO_TYPE_MAP[itemDef.ammoType];
        if (!ammoId) return null;
        const ammoItem = ITEM_BY_ID[ammoId];
        if (!ammoItem) return null;

        const totalBullets = (state.inventory ?? []).reduce(
            (sum, x) => (x.itemId === ammoId ? sum + (x.qty ?? 0) : sum), 0
        );
        const packSize = ammoItem.packSize ?? 30;
        const fullPacks = Math.floor(totalBullets / packSize);
        const remainder = totalBullets % packSize;

        return {
            totalBullets,
            fullPacks,
            remainder,
            packSize,
            hasAmmo: totalBullets > 0,
        };
    }

    return (
        <Modal onClose={onClose} page={page} contentClassName={`${styles.content} modal-standard`} disableClose={true}>
            {/* Верхняя часть: персонаж */}
            <div className={styles.topSection}>
                <div className={styles.character}>
                    <div className={styles.avatar}>
                        {state.avatar?.src ? (
                            <img src={state.avatar.src} alt="Игрок" className={styles.avatarImg} />
                        ) : (
                            <div className={styles.avatarPlaceholder}>👤</div>
                        )}
                    </div>
                    <div className={styles.charStats}>
                        <div className={styles.charName}>{state.nick}</div>
                        <div className={styles.charHp}>
                            ❤️ HP: {state.vitals.health} / {100 + 6 * (state.appliedStats.health ?? 0)}
                        </div>

                        {/* Оружие — кликабельное для атаки */}
                        <div className={styles.weapons}>
                            {melee && (
                                <div className={styles.weaponSlot}>
                                    <div className={styles.weaponInfo}>
                                        <span className={styles.weaponLabel}>🗡️ Ближний:</span>
                                        <span className={styles.weaponName}>{melee.item.name}</span>
                                    </div>
                                </div>
                            )}
                            {weaponSide && (() => {
                                const ammoInfo = getAmmoInfo('pistol');
                                const magCurrent = weaponSide.entry.magCurrent ?? 0;
                                const magSize = weaponSide.entry.magSize ?? 0;
                                const canReload = needsReload('pistol') && hasAmmoInInventory('pistol');

                                return (
                                    <div className={styles.weaponSlot}>
                                        <div className={styles.weaponInfo}>
                                            <span className={styles.weaponLabel}>🔫 Пистолет:</span>
                                            <span className={styles.weaponName}>{weaponSide.item.name}</span>
                                            <span className={styles.weaponAmmo}>
                                                {magCurrent}/{magSize}
                                            </span>
                                            {ammoInfo && (
                                                <span className={styles.weaponAmmoPacks}>
                                                    [{ammoInfo.hasAmmo
                                                        ? `${ammoInfo.totalBullets} шт.`
                                                        : 'нет патронов'}]
                                                </span>
                                            )}
                                        </div>
                                        <div className={styles.weaponActions}>
                                            <button
                                                type="button"
                                                className={styles.reloadBtn}
                                                onClick={() => reloadWeapon('pistol')}
                                                disabled={!canReload || combatOver || defeat}
                                                title={!canReload ? (needsReload('pistol') ? 'Нет патронов в инвентаре' : 'Магазин полон') : ''}
                                            >
                                                Зарядить
                                            </button>
                                        </div>
                                    </div>
                                );
                            })()}
                            {weaponMain && (() => {
                                const ammoInfo = getAmmoInfo('ranged');
                                const magCurrent = weaponMain.entry.magCurrent ?? 0;
                                const magSize = weaponMain.entry.magSize ?? 0;
                                const canReload = needsReload('ranged') && hasAmmoInInventory('ranged');

                                return (
                                    <div className={styles.weaponSlot}>
                                        <div className={styles.weaponInfo}>
                                            <span className={styles.weaponLabel}>🔫 Основное:</span>
                                            <span className={styles.weaponName}>{weaponMain.item.name}</span>
                                            <span className={styles.weaponAmmo}>
                                                {magCurrent}/{magSize}
                                            </span>
                                            {ammoInfo && (
                                                <span className={styles.weaponAmmoPacks}>
                                                    [{ammoInfo.hasAmmo
                                                        ? `${ammoInfo.totalBullets} шт.`
                                                        : 'нет патронов'}]
                                                </span>
                                            )}
                                        </div>
                                        <div className={styles.weaponActions}>
                                            <button
                                                type="button"
                                                className={styles.reloadBtn}
                                                onClick={() => reloadWeapon('ranged')}
                                                disabled={!canReload || combatOver || defeat}
                                                title={!canReload ? (needsReload('ranged') ? 'Нет патронов в инвентаре' : 'Магазин полон') : ''}
                                            >
                                                Зарядить
                                            </button>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>

                        {/* Броня */}
                        {armor && (
                            <div className={styles.armorInfo}>
                                <span className={styles.armorLabel}>🛡️ Броня:</span>
                                <span className={styles.armorName}>{armor.item.name}</span>
                                <span className={styles.armorCondition}>
                                    Состояние: {armor.entry.condition ?? 100}%
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Нижняя часть: мутанты + оружие */}
            <div className={styles.bottomSection}>
                {/* Левая половина: мутант */}
                <div className={styles.mutantPanel}>
                    <h3 className={styles.panelTitle}>Противник</h3>
                    <div className={styles.mutantDisplay}>
                        <div className={styles.mutantAvatar}>
                            <span className={styles.mutantIconLarge}>{mutantData.icon}</span>
                        </div>
                        <div className={styles.mutantDetails}>
                            <div className={styles.mutantNameLarge}>{mutantData.name}</div>
                            <div className={styles.mutantHpBar}>
                                <div
                                    className={styles.mutantHpFill}
                                    style={{ width: `${(mutantHp / target.maxHp) * 100}%` }}
                                />
                            </div>
                            <div className={styles.mutantStatsRow}>
                                <span>HP: {mutantHp}/{target.maxHp}</span>
                                <span>Урон: {mutantData.damage}</span>
                                <span>XP: +{mutantData.xp}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Правая половина: быстрое оружие */}
                <div className={styles.weaponPanel}>
                    <h3 className={styles.panelTitle}>Быстрый выбор</h3>
                    <div className={styles.quickWeapons}>
                        {melee && (() => {
                            const { canAttack, remaining } = getWeaponCooldown('melee');
                            return (
                                <button
                                    type="button"
                                    className={`${styles.quickWeaponBtn} ${!canAttack ? styles.cooldown : ''}`}
                                    title="Ближний бой"
                                    onClick={() => playerAttack('melee')}
                                    disabled={!canAttack || !hasAmmo('melee') || combatOver || defeat}
                                >
                                    <span className={styles.quickWeaponIcon}>⚔️</span>
                                    <span className={styles.quickWeaponName}>{melee.item.name}</span>
                                    {!canAttack && <div className={styles.cooldownBar} style={{ width: `${(remaining / ATTACK_COOLDOWNS.melee) * 100}%` }} />}
                                </button>
                            );
                        })()}
                        {weaponMain && (() => {
                            const { canAttack, remaining } = getWeaponCooldown('ranged');
                            return (
                                <button
                                    type="button"
                                    className={`${styles.quickWeaponBtn} ${!canAttack ? styles.cooldown : ''}`}
                                    title="Основное оружие"
                                    onClick={() => playerAttack('ranged')}
                                    disabled={!canAttack || !hasAmmo('ranged') || combatOver || defeat}
                                >
                                    <span className={styles.quickWeaponIcon}>🔫</span>
                                    <span className={styles.quickWeaponName}>{weaponMain.item.name}</span>
                                    {!canAttack && <div className={styles.cooldownBar} style={{ width: `${(remaining / ATTACK_COOLDOWNS.ranged) * 100}%` }} />}
                                </button>
                            );
                        })()}
                        {weaponSide && (() => {
                            const { canAttack, remaining } = getWeaponCooldown('pistol');
                            return (
                                <button
                                    type="button"
                                    className={`${styles.quickWeaponBtn} ${!canAttack ? styles.cooldown : ''}`}
                                    title="Пистолет"
                                    onClick={() => playerAttack('pistol')}
                                    disabled={!canAttack || !hasAmmo('pistol') || combatOver || defeat}
                                >
                                    <span className={styles.quickWeaponIcon}>🔫</span>
                                    <span className={styles.quickWeaponName}>{weaponSide.item.name}</span>
                                    {!canAttack && <div className={styles.cooldownBar} style={{ width: `${(remaining / ATTACK_COOLDOWNS.pistol) * 100}%` }} />}
                                </button>
                            );
                        })()}
                    </div>
                </div>
            </div>

            {/* Действия или результат */}
            {!combatOver ? (
                <div className={styles.actions}>
                    <button type="button" className={styles.btn} onClick={flee}>
                        Сбежать
                    </button>
                </div>
            ) : victory ? (
                <div className={styles.victory}>
                    <h3 className={styles.victoryTitle}>🏆 Победа!</h3>
                    <p>+{mutantData.xp} опыта</p>
                    <button type="button" className={styles.btn} onClick={onClose}>
                        Продолжить
                    </button>
                </div>
            ) : defeat ? (
                <div className={styles.defeat}>
                    <h3 className={styles.defeatTitle}>💀 Вы погибли...</h3>
                    <button type="button" className={styles.btn} onClick={onClose}>
                        В меню
                    </button>
                </div>
            ) : null}

            {/* Журнал */}
            {log.length > 0 && (
                <div className={styles.log}>
                    <h3 className={styles.logTitle}>Журнал боя</h3>
                    <ul>
                        {log.map((msg, i) => (
                            <li key={i}>{msg}</li>
                        ))}
                    </ul>
                </div>
            )}
        </Modal>
    );
}

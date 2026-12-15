import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from '@/styles/components/sectormap.module.scss';

// Карта окрестностей: полная сетка size×size с окном viewport×viewport.
// Поддерживает drag камеры, выбор сектора кликом/тапом и подсветку маршрута.
// Отображает мутантов на карте.
export default function SectorMap({ map, position, avatar, mapImage, pendingRoute, disabled, onMove, onSelectRoute, mutants, moving }) {
    const { size, viewport } = map;
    const transitions = useMemo(() => (map ? map.transitions : []) ?? [], [map]);
    const pos = position ?? map.start;
    const mutantSpawns = useMemo(() => mutants ?? [], [mutants]);

    const [pan, setPan] = useState({ row: 0, col: 0 });
    const [dragging, setDragging] = useState(false);

    const dragRef = useRef(null);
    const suppressClickRef = useRef(false);
    const prevPosRef = useRef(pos);

    // Получаем мутанта на позиции
    const getMutantAt = useCallback((row, col) => {
        return mutantSpawns?.find((m) => m.row === row && m.col === col && !m.defeated);
    }, [mutantSpawns]);

    const isAdjacent = useCallback((row, col) => {
        return Math.max(Math.abs(row - pos.row), Math.abs(col - pos.col)) === 1;
    }, [pos.row, pos.col]);

    // Маршрут: идём по диагонали, когда отличаются обе координаты.
    const buildRoute = useCallback((toRow, toCol) => {
        const steps = [];
        let row = pos.row;
        let col = pos.col;
        while (row !== toRow || col !== toCol) {
            if (row < toRow) row += 1;
            else if (row > toRow) row -= 1;

            if (col < toCol) col += 1;
            else if (col > toCol) col -= 1;

            steps.push({ row, col });
        }
        return steps;
    }, [pos.row, pos.col]);

    const handleCellClickRef = useRef(null);
    const handleCellClick = useCallback((row, col) => {
        if (disabled) return;

        if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
        }

        if (row === pos.row && col === pos.col) return;

        // Просто перемещаем игрока — мутанты обрабатываются в CenterPanel
        if (isAdjacent(row, col)) {
            setPan({ row: 0, col: 0 });
            onMove(row, col);
            return;
        }

        onSelectRoute(buildRoute(row, col));
    }, [disabled, pos.row, pos.col, onMove, onSelectRoute, isAdjacent, buildRoute]);
    useEffect(() => {
        handleCellClickRef.current = handleCellClick;
    }, [handleCellClick]);

    // Клавиатура (десктоп): WASD/стрелки, по одному сектору.
    useEffect(() => {
        const onKey = (e) => {
            const dir = {
                ArrowUp: [-1, 0],
                KeyW: [-1, 0],
                ArrowDown: [1, 0],
                KeyS: [1, 0],
                ArrowLeft: [0, -1],
                KeyA: [0, -1],
                ArrowRight: [0, 1],
                KeyD: [0, 1],
            }[e.code];

            if (!dir || disabled) return;

            e.preventDefault();

            const nr = Math.max(0, Math.min(size - 1, pos.row + dir[0]));
            const nc = Math.max(0, Math.min(size - 1, pos.col + dir[1]));

            if (nr !== pos.row || nc !== pos.col) {
                setPan({ row: 0, col: 0 });
                onMove(nr, nc);
            }
        };

        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [pos, size, onMove, disabled]);

    // При фактическом перемещении игрока сбрасываем ручной pan.
    useEffect(() => {
        const prev = prevPosRef.current;
        if (prev.row !== pos.row || prev.col !== pos.col) {
            setPan({ row: 0, col: 0 });
            prevPosRef.current = pos;
        }
    }, [pos]);

    // Камера следует за игроком и зажимается в пределах карты.
    const follow = useMemo(() => {
        const half = Math.floor(viewport / 2);
        const max = size - viewport;

        return {
            row: Math.max(0, Math.min(max, pos.row - half)),
            col: Math.max(0, Math.min(max, pos.col - half)),
        };
    }, [pos.row, pos.col, viewport, size]);

    const offset = useMemo(() => {
        const max = size - viewport;
        return {
            row: Math.max(0, Math.min(max, follow.row + pan.row)),
            col: Math.max(0, Math.min(max, follow.col + pan.col)),
        };
    }, [follow, pan, size, viewport]);

    // Drag: без pointer capture, чтобы не ломать click по ячейкам на десктопе.
    function onPointerDown(e) {
        dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            startRow: pan.row,
            startCol: pan.col,
            cellPx: e.currentTarget.clientWidth / viewport,
            moved: false,
        };
        setDragging(true);
    }

    useEffect(() => {
        if (!dragging) return undefined;

        const onMovePointer = (e) => {
            const d = dragRef.current;
            if (!d) return;

            const dx = e.clientX - d.startX;
            const dy = e.clientY - d.startY;

            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) d.moved = true;

            if (d.moved) {
                setPan({
                    row: d.startRow - dy / d.cellPx,
                    col: d.startCol - dx / d.cellPx,
                });
            }
        };

        const onUpPointer = () => {
            if (dragRef.current?.moved) suppressClickRef.current = true;
            dragRef.current = null;
            setDragging(false);
        };

        window.addEventListener('pointermove', onMovePointer);
        window.addEventListener('pointerup', onUpPointer);
        window.addEventListener('pointercancel', onUpPointer);

        return () => {
            window.removeEventListener('pointermove', onMovePointer);
            window.removeEventListener('pointerup', onUpPointer);
            window.removeEventListener('pointercancel', onUpPointer);
        };
    }, [dragging]);

    const cells = useMemo(() => Array.from({ length: size }, (_, row) =>
        Array.from({ length: size }, (_, col) => {
            const isPlayer = row === pos.row && col === pos.col;
            const isTransition = transitions.some((t) => t.at.row === row && t.at.col === col);
            const isRoute = pendingRoute?.some((s) => s.row === row && s.col === col);
            const mutant = getMutantAt(row, col);

            return (
                <div
                    key={`${row}-${col}`}
                    className={`${styles.cell} ${isPlayer ? styles.player : ''} ${isTransition ? styles.exit : ''} ${isRoute ? styles.route : ''} ${mutant ? styles.mutant : ''}`}
                    title={mutant ? `Мутант: ${mutant.name} (HP: ${mutant.hp}/${mutant.maxHp})` : `Сектор ${row + 1}:${col + 1}`}
                    onClick={() => handleCellClickRef.current?.(row, col)}
                >
                    {isPlayer && (
                        <span className={`${styles.playerAvatar} ${moving ? styles.moving : ''}`} role="img" aria-label="Игрок">
                            {avatar?.src ? (
                                <img src={avatar.src} alt="Игрок" className={styles.playerAvatarImg} />
                            ) : (
                                <span className={styles.playerAvatarPlaceholder} />
                            )}
                        </span>
                    )}
                    {isTransition && !isPlayer && <span className={styles.exitIcon}>Ⓜ</span>}
                    {mutant && !isPlayer && (
                        <span className={styles.mutantIcon} title={mutant.name}>
                            {mutant.icon}
                        </span>
                    )}
                </div>
            );
        }),
    ).flat(), [
        size, pos.row, pos.col, transitions, pendingRoute, avatar,
        getMutantAt, moving,
    ]);

    const worldStyle = {
        transform: `translate3d(${(-offset.col / size) * 100}%, ${(-offset.row / size) * 100}%, 0)`,
        gridTemplateColumns: `repeat(${size}, 1fr)`,
        gridTemplateRows: `repeat(${size}, 1fr)`,
        width: `${(size / viewport) * 100}%`,
        height: `${(size / viewport) * 100}%`,
        backgroundImage: mapImage ? `url(${mapImage})` : undefined,
    };

    return (
        <div className={`${styles.viewport} ${dragging ? styles.dragging : ''}`} onPointerDown={onPointerDown}>
            <div className={styles.world} style={worldStyle}>
                {cells}
            </div>
        </div>
    );
}

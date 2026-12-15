import styles from '@/styles/components/itemCard.module.scss';

// Цвета по типам предметов.
const ITEM_TYPE_COLORS = {
    weapon: '#e74c3c',
    armor: '#3498db',
    helmet: '#3498db',
    consumable: '#2ecc71',
    ammo: '#f39c12',
    med: '#e91e63',
    gear: '#9b59b6',
};

// Маппинг типов предметов на SVG-иконки.
const TYPE_ICONS = {
    weapon: '/icons/weapon.svg',
    armor: '/icons/armor.svg',
    helmet: '/icons/armor.svg',
    consumable: '/icons/consumable.svg',
    ammo: '/icons/ammo.svg',
    med: '/icons/med.svg',
    gear: '/icons/gear.svg',
};

const DEFAULT_ICON = '/icons/weapon.svg';

/**
 * Унифицированный компонент отображения предмета.
 *
 * @param {object} props
 * @param {object} props.item — объект предмета из ITEM_BY_ID
 * @param {string} [props.icon] — кастомная иконка (переопределяет авто-определение)
 * @param {'compact'|'expanded'} [props.mode='compact'] — режим отображения
 * @param {string} [props.detailColor] — цвет имени предмета
 * @param {React.ReactNode} [props.children] — доп. контент (кнопки и т.п.)
 * @param {function} [props.onClick] — обработчик клика по имени
 * @param {boolean} [props.clickable] — сделать имя кликабельным
 * @param {boolean} [props.showIcon=true] — показывать иконку
 * @param {string} [props.className] — доп. CSS-класс
 */
export default function ItemCard({
    item,
    icon,
    mode = 'compact',
    detailColor,
    children,
    onClick,
    clickable,
    showIcon = true,
    className = '',
}) {
    if (!item) return null;

    const itemIcon = icon || TYPE_ICONS[item.type] || DEFAULT_ICON;
    const color = detailColor || ITEM_TYPE_COLORS?.[item.type];

    if (mode === 'expanded') {
        return (
            <div className={`${styles.expanded} ${className}`.trim()}>
                <div className={styles.expandedHeader}>
                    {showIcon && (
                        <div className={styles.expandedIcon}>
                            <img src={itemIcon} alt={item.name} className={styles.expandedIconImg} />
                        </div>
                    )}
                    <div className={styles.expandedTitleInfo}>
                        <span
                            className={styles.expandedName}
                            style={{ color }}
                        >
                            {item.name}
                        </span>
                    </div>
                </div>
                {item.description && (
                    <div className={styles.expandedDesc}>{item.description}</div>
                )}
                {children && (
                    <div className={styles.expandedActions}>
                        {children}
                    </div>
                )}
            </div>
        );
    }

    // compact mode
    return (
        <div className={`${styles.compact} ${className}`.trim()}>
            {showIcon && (
                <div className={styles.compactIcon}>
                    <img src={itemIcon} alt={item.name} className={styles.compactIconImg} />
                </div>
            )}
            <div className={styles.compactInfo}>
                {clickable ? (
                    <span
                        className={styles.compactNameClickable}
                        style={{ color }}
                        onClick={onClick}
                    >
                        {item.name}
                    </span>
                ) : (
                    <span className={styles.compactName} style={{ color }}>
                        {item.name}
                    </span>
                )}
                {children && (
                    <div className={styles.compactChildren}>
                        {children}
                    </div>
                )}
            </div>
        </div>
    );
}

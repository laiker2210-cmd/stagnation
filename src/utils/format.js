// Единый форматтер денег (итерация 11): группировка ru-RU, >= 1e9 — компактно «1,9 млрд».
// Точки рендера: ProfileModal (чёрные рубли), TraderModal (баланс/«Купить · N ₽»/«Продать»), CharacterModal (цена очка).
const grouped = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('ru-RU', { notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 });

export function formatMoney(value) {
    if (value === null || value === undefined || value === '') return '—';
    const n = typeof value === 'number' ? value : Number(value);
    if (Number.isNaN(n)) return '—';
    if (Math.abs(n) >= 1e9) return compact.format(n);
    return grouped.format(n);
}

export default formatMoney;
// Меню PDA (раздел 1.2), «Мои данные» (раздел 1.3), «Меню» (раздел 1.5).

export const PDA_ITEMS = [
    { id: 'messages', label: 'Сообщения' },
    { id: 'my-data', label: 'Мои данные' },
    { id: 'notifications', label: 'Уведомления' },
    { id: 'grouping', label: 'Группировка' },
    { id: 'journal', label: 'Журнал' },
    { id: 'rating', label: 'Рейтинг' },
    { id: 'support', label: 'Техническая поддержка' },
    { id: 'exit', label: 'Выход' },
];

export const MY_DATA_ITEMS = [
    { id: 'settings', label: 'Настройки' },
    { id: 'characteristics', label: 'Характеристики', target: 'character' },
    { id: 'quests', label: 'Задания' },
    { id: 'squad', label: 'Мой отряд' },
    { id: 'logs', label: 'Логи' },
    { id: 'statistics', label: 'Статистика', target: 'stats' },
    { id: 'achievements', label: 'Достижения' },
    { id: 'class', label: 'Класс', target: 'skills' },
    { id: 'auth-history', label: 'История авторизаций' },
    { id: 'daily', label: 'Ежедневные призы' },
    { id: 'exit', label: 'Выход' },
];

export const MENU_ITEMS = [
    { id: 'bonuses', label: 'Бонусы' },
    { id: 'map', label: 'Карта локаций' },
    { id: 'help', label: 'Помощь' },
    { id: 'library', label: 'Библиотека знаний' },
    { id: 'encyclopedia', label: 'Энциклопедия' },
    { id: 'shop', label: 'Магазин' },
    { id: 'premium-shop', label: 'Платный магазин' },
    { id: 'forum', label: 'Форум' },
    { id: 'agreement', label: 'Соглашение', target: 'agreement' },
    { id: 'rules', label: 'Правила' },
];

// Элементы пунктов станции (нижняя панель, раздел 1.1).
export const STATION_POINTS = [
    { id: 'trader', label: 'Торговец' },
    { id: 'npc', label: 'НПС' },
    { id: 'storage', label: 'Камера хранения' },
    { id: 'faction-traders', label: 'Фракционные торговцы' },
    { id: 'faction-hq', label: 'Штаб фракции' },
    { id: 'group-hq', label: 'Штаб группировки' },
    { id: 'outskirts', label: 'Переход в окрестности' },
    { id: 'tunnel', label: 'Переход в тоннель' },
];

// Действия под изображением (раздел 1.1).
// Удалены: Компас, Бинокль, Скрещённые мечи — не реализованы.
export const SCAN_ACTIONS = [];

// Статистика (заглушка — документ не расписывает содержимое раздела).
export const statistics = [
    { label: 'Убито мутантов', value: 0 },
    { label: 'Убито игроков', value: 0 },
    { label: 'Заданий выполнено', value: 0 },
    { label: 'Пройдено тоннелей', value: 0 },
    { label: 'Найдено артефактов', value: 0 },
    { label: 'Смертей', value: 0 },
];

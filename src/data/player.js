// Моковые данные игрока. Будут заменены на реальные после подключения бэкенда.
export const player = {
    id: 48271,
    nick: 'Сталкер',
    level: 1,
    rank: 'Новичок',
    experience: 0,
    expToNextLevel: 500,
    gender: 'мужской',
    status: 'Я выживаю, значит — существую.',
    grouping: null, // группировка (null — не состоит)
    groupingRank: null, // звание в группировке
    reputation: 0, // репутация игрока (−100…+100)
    avatar: null, // изображение анкеты
    name: 'Иван', // имя в анкете
    birthDate: '12.04.2064',
    country: 'Россия',
    biography: 'Родился в тоннелях. Поверхность видел только из щели вентиляции.',
    location: 'МетроДепо',
    onlineTime: '3 ч 47 мин',
    lastSeen: 'сегодня',
    registeredAt: '14.10.2026',
};

// Стартовые валюты (раздел 5 «Валюты»)
export const wallet = {
    blackRubles: 500,
    metroTokens: 0, // ЖМ — реальные деньги
    classTokens: 0, // ЖС
    groupTokens: 0, // ЖГ
};

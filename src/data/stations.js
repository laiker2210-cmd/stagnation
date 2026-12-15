// Локации и их изображения. Каждая станция/окрестности имеют свою картинку.
// Файлы лежат в public/stations/. Пока файла нет — показывается плейсхолдер.
// type: 'station' — станция (картинка станции), 'outskirts' — окрестности (карта секторов).
// hasBar — есть ли на станции бар (значок поверх изображения).
// У окрестностей поле map описывает карту секторов:
//   size — сторона квадратной сетки, viewport — видимое окно,
//   entries — сектора входа в окрестности (из каких локаций и где спавн),
//   transitions — сектора переходов из окрестностей в другие локации.
//   mutants — спавн мутантов (генерируется при входе).
import { generateMutantSpawns } from './mutants';

export const STATIONS = [
    {
        id: 'metro-depo',
        name: 'МетроДепо',
        type: 'station',
        image: '/stations/metro-depo.png',
        hasBar: true,
    },
    {
        id: 'metro-depo-outskirts',
        name: 'Окрестности МетроДепо',
        type: 'outskirts',
        image: '/stations/metro-depo-outskirts.png',
        map: {
            size: 20,
            viewport: 10,
            start: { row: 10, col: 10 },
            entries: [
                { from: 'МетроДепо', at: { row: 4, col: 4 } },
            ],
            transitions: [
                {
                    id: 'metro-depo-station',
                    at: { row: 4, col: 4 },
                    to: 'МетроДепо',
                    label: 'Перейти на станцию: МетроДепо',
                },
            ],
            // Генерируем спавн мутантов при старте.
            mutantSpawns: generateMutantSpawns(20, 15),
        },
    },
    // Каждая новая станция или окрестности добавляются отдельной записью.
];
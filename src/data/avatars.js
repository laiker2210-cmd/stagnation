// 6 базовых аватаров (3:4). Файлы лежат в public/avatars/.
// Именование: avatar1.jpg … avatar6.jpg (рекомендуемый размер 360×480, формат PNG/JPG).
export const BASE_AVATARS = Array.from({ length: 6 }, (_, i) => {
    const n = i + 1;
    return { id: `avatar-${n}`, number: n, src: `/avatars/avatar${n}.jpg` };
});
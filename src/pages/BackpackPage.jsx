import BackpackPanel from '@/components/BackpackPanel'

// /backpack — тонкая обёртка над BackpackPanel. «Удалить предмет» остаётся локальной модалкой
// на странице (§2.3); логика инвентаря/экипировки не менялась.
export default function BackpackPage() {
    return <BackpackPanel />
}
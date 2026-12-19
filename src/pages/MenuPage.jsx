import { STR_MENU_PLACEHOLDER } from '@/data/constants'

// /menu — заглушка (L-03), наполняется позже. Раньше screen='menu' в GameScreen.
export default function MenuPage() {
    return (
        <section>
            <h2>Меню</h2>
            <p>{STR_MENU_PLACEHOLDER}</p>
        </section>
    )
}
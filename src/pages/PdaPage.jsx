import { STR_PDA_PLACEHOLDER } from '@/data/constants'

// /pda — заглушка (L-03), наполняется позже. Раньше screen='pda' в GameScreen.
export default function PdaPage() {
    return (
        <section>
            <h2>PDA</h2>
            <p>{STR_PDA_PLACEHOLDER}</p>
        </section>
    )
}
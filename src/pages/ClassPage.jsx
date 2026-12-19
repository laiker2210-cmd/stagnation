import { useNavigate } from 'react-router-dom'
import ClassModal from '@/components/ClassModal'

// /class — тонкая обёртка над ClassModal. Подтверждение «Сменить класс» остаётся локальным
// внутри ClassModal (§2.3); логика (ЖС, кулдаун 24 ч) не менялась.
export default function ClassPage() {
    const navigate = useNavigate()

    return (
        <ClassModal page onClose={() => navigate(-1)} onBack={() => navigate(-1)} />
    )
}
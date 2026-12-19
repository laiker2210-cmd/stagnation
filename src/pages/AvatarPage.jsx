import { useNavigate } from 'react-router-dom'
import AvatarModal from '@/components/AvatarModal'

// Пикер аватара вынесен на отдельный маршрут /profile/avatar.
// Обёртка GameLayout даёт каркас (topbar/footer/меню); AvatarModal рендерится как инлайн-блок.
export default function AvatarPage() {
    const navigate = useNavigate()

    return (
        <AvatarModal
            page
            onClose={() => navigate('/profile')}
            onBack={() => navigate(-1)}
        />
    )
}
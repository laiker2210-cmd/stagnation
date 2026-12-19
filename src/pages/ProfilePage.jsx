import { useNavigate } from 'react-router-dom'
import ProfileModal from '@/components/ProfileModal'

// Пикер аватара вынесен на отдельный маршрут /profile/avatar.
// На /profile рендерится только профиль; кнопка «Выбрать изображение» ведёт на этот маршрут.
export default function ProfilePage() {
    const navigate = useNavigate()

    return (
        <ProfileModal
            page
            pageNav={false}
            onClose={() => navigate('/game')}
            onBack={() => navigate('/game')}
            onOpenCharacter={() => navigate('/character')}
            onOpenSkills={() => navigate('/skills')}
            onOpenClass={() => navigate('/class')}
            onOpenAvatar={() => navigate('/profile/avatar')}
            onExit={() => navigate('/game')}
        />
    )
}


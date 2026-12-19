import { useLocation, useNavigate } from 'react-router-dom'
import RegisterModal from '@/components/RegisterModal'
import { seedPlayerState } from '@/store/playerStore'

// Публичная страница /register — тонкая обёртка над RegisterModal (модалка всегда открыта).
// Гостевой фильтр (GuestOnly) редиректит уже вошедшего на /game. «Пользовательское соглашение»
// живёт в MainModal лендинга (/) — со страницы регистрации переходим на лендинг (итерация 2).
export default function RegisterPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const from = location.state?.from?.pathname || '/game'

    const handleLogin = () => {
        seedPlayerState()
        navigate(from)
    }

    const handleClose = () => navigate(-1)

    return (
        <RegisterModal
            page
            isOpen
            onClose={handleClose}
            onOpenAgreement={() => navigate('/')}
            onLogin={handleLogin}
        />
    )
}
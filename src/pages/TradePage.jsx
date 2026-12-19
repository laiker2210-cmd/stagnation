import { useNavigate } from 'react-router-dom'
import TraderModal from '@/components/TraderModal'

// /trade — тонкая обёртка над TraderModal. Выбор qty товара остаётся локальным (§2.3);
// суммы/pack_size не менялись. Прямой заход без «входа» → RequireAuth редиректит /login.
export default function TradePage() {
    const navigate = useNavigate()

    return (
        <TraderModal page onClose={() => navigate(-1)} onBack={() => navigate(-1)} />
    )
}
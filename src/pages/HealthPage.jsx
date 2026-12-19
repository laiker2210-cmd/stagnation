import { useNavigate } from 'react-router-dom'
import HealthModal from '@/components/HealthModal'

// /health — тонкая обёртка над HealthModal (♥ в TopBar теперь ведёт сюда). Логика не менялась.
export default function HealthPage() {
    const navigate = useNavigate()

    return (
        <HealthModal page onClose={() => navigate(-1)} />
    )
}
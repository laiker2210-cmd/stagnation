// Инлайн-SVG иконки нижнего меню (24×24, stroke="currentColor", fill="none").
// stroke-width="2", stroke-linecap/linejoin="round".
// Иконки предметов из public/icons/ не переиспользовать.

export const HomeIcon = ({ className = '' }) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
)

export const PersonIcon = ({ className = '' }) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="7" r="4" />
        <path d="M12 15v1m0 8l-4-4m4 4l4-4" />
    </svg>
)

export const PdaIcon = ({ className = '' }) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <line x1="5" y1="15" x2="19" y2="15" />
        <line x1="5" y1="19" x2="19" y2="19" />
        <circle cx="12" cy="22" r="1" />
    </svg>
)

export const BackpackIcon = ({ className = '' }) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M12 7v-2m0 0H6m6 0h6" />
        <path d="M6 13h12" />
    </svg>
)

export const MenuIcon = ({ className = '' }) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="4" y1="6" x2="20" y2="6" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
)

// Иконки пунктов станции (нижняя панель, раздел 1.1) — инлайн-SVG 24×24 currentColor.

export const FactionTradersIcon = ({ className = '' }) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
        <circle cx="9" cy="15" r="1.6" />
        <circle cx="15" cy="15" r="1.6" />
    </svg>
)

export const FactionHqIcon = ({ className = '' }) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 20l9-5 9 5v-11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <path d="M9 20v-6h6v6" />
        <path d="M12 11V9" />
    </svg>
)

export const GroupHqIcon = ({ className = '' }) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l3 5 5 3-5 3-3 5-3-5-5-3 5-3 3-5z" />
        <circle cx="12" cy="12" r="2.6" />
    </svg>
)

export const OutskirtsIcon = ({ className = '' }) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12h4l2 5 3-3 4 4 4-7 2-3h5" />
        <circle cx="17" cy="9" r="1.6" />
    </svg>
)

export const TunnelIcon = ({ className = '' }) => (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 5h16v4H4z" />
        <path d="M4 15h16v4H4z" />
        <path d="M10 3v2m4-2v2" />
        <path d="M10 19v2m4-2v2" />
    </svg>
)
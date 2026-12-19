import { useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Quote from '@/components/Quote'
import Title from '@/components/Title'
import LoginFrame from '@/components/LoginFrame'
import Footer from '@/components/Footer'
import { seedPlayerState } from '@/store/playerStore'
import MainModal from '@/components/MainModal'
import { TABS } from '@/data/tabs'
import styles from '@/styles/components/modal.module.scss'
import pageStyles from '@/styles/components/login.module.scss'


// 19f: block order from owner command (backup NOT the tabs source): tab-name row top with top gap, NO inline panel below tabs -> Quote -> Title 'Stagnation' -> LoginFrame 'Вход в мир Стагнации' -> Footer bottom.
// Tabs open the existing MainModal in controlled mode (MainModal supplies isOpen/activeTab/onClose/onChangeTab and its own verbatim tabs/render markup; no new styles invented here).
// Tab behavior: click tab -> open; click same tab again -> close; click other tab while open -> switch content in the already-open modal (no close/open flicker); overlay click / Escape -> onClose (Modal already listens Escape + overlay at disableClose=false).
export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/game'
  const [openTab, setOpenTab] = useState(null)

  const handleLogin = () => {
    seedPlayerState()
    navigate(from)
  }

  const onTabClick = (id) => {
    setOpenTab((prev) => (prev === id ? null : id))
  }

  return (
    <div className={pageStyles.loginPage}>
      <div className={styles.tabs}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={openTab === tab.id ? styles.tab + ' ' + styles.active : styles.tab}
            onClick={() => onTabClick(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className={pageStyles.loginQuote}>
        <Quote />
      </div>
      <Title />
      <LoginFrame
        onOpenRegister={() => navigate('/register')}
        onLogin={handleLogin}
      />
      <Footer />
      <MainModal
        isOpen={openTab !== null}
        activeTab={openTab || 'history'}
        onClose={() => setOpenTab(null)}
        onChangeTab={setOpenTab}
      />
    </div>
  )
}
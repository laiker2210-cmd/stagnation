import { useState } from 'react';
import AshBackground from '@/components/AshBackground';
import TopLinks from '@/components/TopLinks';
import Quote from '@/components/Quote';
import Title from '@/components/Title';
import LoginFrame from '@/components/LoginFrame';
import Footer from '@/components/Footer';
import MainModal from '@/components/MainModal';
import RegisterModal from '@/components/RegisterModal';
import GameScreen from '@/components/GameScreen';
import { PlayerProvider } from '@/store/playerStore';

function App() {
  const [mainModalOpen, setMainModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('history');
  const [registerOpen, setRegisterOpen] = useState(false);
  const [inGame, setInGame] = useState(false);

  const handleOpenMain = (tab) => {
    setActiveTab(tab);
    setMainModalOpen(true);
  };

  const handleOpenAgreementFromReg = () => {
    setRegisterOpen(false);
    setActiveTab('agreement');
    setMainModalOpen(true);
  };

  // Вход/регистрация без бэкенда: сразу переключаемся на игровой экран. - когданибуть тут заменю вход на бэкенд
  const handleLogin = () => setInGame(true);

  if (inGame) {
    return (
      <>
        <AshBackground />
        <PlayerProvider>
          <GameScreen />
        </PlayerProvider>
      </>
    );
  }

  return (
    <>
      <AshBackground />
      <TopLinks onOpenMain={handleOpenMain} />
      <main className="page-main">
        <Quote />
        <Title />
        <LoginFrame
          onOpenRegister={() => setRegisterOpen(true)}
          onLogin={handleLogin}
        />
      </main>
      <Footer />
      <MainModal
        isOpen={mainModalOpen}
        activeTab={activeTab}
        onClose={() => setMainModalOpen(false)}
        onChangeTab={setActiveTab}
      />
      <RegisterModal
        isOpen={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onOpenAgreement={handleOpenAgreementFromReg}
        onLogin={handleLogin}
      />
    </>
  );
}

export default App;
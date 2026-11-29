import React from 'react';
import { BottomNav } from './components/BottomNav';
import { InfoTipSheet } from './components/InfoTipSheet';
import { NewsDetailSheet } from './components/NewsDetailSheet';
import { OnboardingTour } from './components/OnboardingTour';
import { ToastBanner } from './components/ToastBanner';
import { DepositModal } from './components/WalletModals';
import { AppProvider, useApp } from './context/AppContext';
import { HomeScreen } from './screens/HomeScreen';
import { NewsHubScreen } from './screens/NewsHubScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { TradeScreen } from './screens/TradeScreen';
import { WalletScreen } from './screens/WalletScreen';

const AppShell: React.FC = () => {
  const { activeTab, showNewsHub, hasCompletedOnboarding, depositModalOpen, closeDepositModal } = useApp();

  return (
    <div
      className="min-h-screen w-full flex justify-center"
      style={{ backgroundColor: 'var(--bg-subtle)' }}
    >
      <div
        className="w-full max-w-[430px] min-h-screen relative overflow-x-clip"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderLeft: '1px solid var(--border-card)',
          borderRight: '1px solid var(--border-card)',
        }}
      >
        <main>
          {activeTab === 'home' && (showNewsHub ? <NewsHubScreen /> : <HomeScreen />)}
          {activeTab === 'trade' && <TradeScreen />}
          {activeTab === 'wallet' && <WalletScreen />}
          {activeTab === 'profile' && <ProfileScreen />}
        </main>

        <BottomNav />
        {!hasCompletedOnboarding && <OnboardingTour />}
        <InfoTipSheet />
        <NewsDetailSheet />
        {depositModalOpen && <DepositModal onClose={closeDepositModal} />}
        <ToastBanner />
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
};

export default App;

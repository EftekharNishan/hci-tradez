import React from 'react';
import { CandlestickChart, Home, User, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { NavTab } from '../types';

const TABS: { id: NavTab; label: string; icon: React.FC<{ size?: number; strokeWidth?: number }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'trade', label: 'Trade', icon: CandlestickChart },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'profile', label: 'Profile', icon: User },
];

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, setShowNewsHub } = useApp();

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderTop: '1px solid var(--border-card)',
      }}
    >
      <div className="grid grid-cols-4 px-2 py-1.5">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'home') setShowNewsHub(false);
              }}
              aria-current={active ? 'page' : undefined}
              className="min-h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? 'var(--brand-soft)' : 'transparent',
                color: active ? 'var(--brand-primary)' : 'var(--ink-muted)',
              }}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 1.9} />
              <span className={`text-[11px] leading-tight ${active ? 'font-bold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

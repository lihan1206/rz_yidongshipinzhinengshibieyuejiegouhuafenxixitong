import React from 'react';
import { LayoutDashboard, History, Settings } from 'lucide-react';

interface NavigationProps {
    activeTab: 'dashboard' | 'history' | 'settings';
    setActiveTab: (tab: 'dashboard' | 'history' | 'settings') => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
    const tabs = [
        { id: 'dashboard', label: '实时识别', icon: LayoutDashboard },
        { id: 'history', label: '历史记录', icon: History },
        { id: 'settings', label: '设置中心', icon: Settings },
    ] as const;

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-slate-200 pb-safe z-20">
            <div className="max-w-md mx-auto px-6 h-16 flex justify-around items-center">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex flex-col items-center justify-center space-y-1 transition-all duration-300 relative group`}
                        >
                            <div
                                className={`p-2 rounded-xl transition-all ${isActive
                                    ? 'bg-primary-100 text-primary-600 scale-110'
                                    : 'text-slate-400 group-hover:bg-slate-50 group-hover:text-slate-600'
                                    }`}
                            >
                                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                            </div>
                            <span className={`text-[10px] font-medium ${isActive ? 'text-primary-600' : 'text-slate-400'}`}>
                                {tab.label}
                            </span>
                            {isActive && (
                                <div className="absolute -top-1 w-1 h-1 bg-primary-600 rounded-full animate-pulse" />
                            )}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
};

export default Navigation;

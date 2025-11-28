
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, MessageSquare, Settings, Activity, Shield, 
  Moon, Sun, LogOut, Search, Filter, ChevronDown, Bell, Menu, X, Tv, 
  TrendingUp, DollarSign, UserMinus, RotateCcw, Check, Calendar
} from 'lucide-react';
import { StatCard } from './components/StatCard';
import { RevenueChart, GrowthChart } from './components/DashboardCharts';
import { ConfigPanel } from './components/ConfigPanel';
import { Simulator } from './components/Simulator';
import { CommunicationPanel } from './components/CommunicationPanel';
import { LoginScreen } from './components/LoginScreen';
import { TeamPanel } from './components/TeamPanel';
import { 
  Subscriber, SubscriptionStatus, WebhookLog, AppConfig, 
  AdminUser, AdminRole, TimeRange 
} from './types';
import { MOCK_SUBSCRIBERS, INITIAL_LOGS } from './constants';

const INITIAL_CONFIG: AppConfig = {
  stripeSecretKey: '',
  stripeWebhookSecret: '',
  telegramBotToken: '',
  telegramChannelId: '',
  mailchimpApiKey: '',
  mailchimpAudienceId: ''
};

export default function App() {
  // Auth & User State
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  
  // App Data State
  const [subscribers, setSubscribers] = useState<Subscriber[]>(MOCK_SUBSCRIBERS);
  const [logs, setLogs] = useState<WebhookLog[]>(INITIAL_LOGS);
  const [config, setConfig] = useState<AppConfig>(INITIAL_CONFIG);
  
  // UI State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'subscribers' | 'communication' | 'simulator' | 'settings' | 'team'>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Filters
  const [subscriberFilter, setSubscriberFilter] = useState<SubscriptionStatus | 'all'>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [timeFilter, setTimeFilter] = useState<TimeRange | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Effects
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Derived Data
  const uniqueChannels = Array.from(new Set(subscribers.map(s => s.channel)));
  
  // --- LÓGICA DE FILTRAGEM ---
  // 1. Aplica todos os filtros de uma vez para garantir consistência
  const filteredSubscribers = subscribers.filter(sub => {
    // Filtro 1: Canal (Ocorre tanto no Header quanto na Lista)
    const matchesChannel = channelFilter === 'all' || sub.channel === channelFilter;

    // Filtro 2: Status (Ativo, Cancelado, etc.)
    const matchesStatus = subscriberFilter === 'all' || sub.status === subscriberFilter;
    
    // Filtro 3: Busca (Nome ou Email)
    const matchesSearch = sub.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          sub.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Filtro 4: Tempo (Quando se cadastrou)
    let matchesTime = true;
    if (timeFilter !== 'all') {
      const joinDate = new Date(sub.joinDate);
      const now = new Date();
      
      // Zera as horas para comparar apenas os dias
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const joinDay = new Date(joinDate.getFullYear(), joinDate.getMonth(), joinDate.getDate());

      if (timeFilter === TimeRange.TODAY) {
        matchesTime = joinDay.getTime() === today.getTime();
      } else if (timeFilter === TimeRange.WEEK) {
        const oneWeekAgo = new Date(today);
        oneWeekAgo.setDate(today.getDate() - 7);
        matchesTime = joinDay >= oneWeekAgo;
      } else if (timeFilter === TimeRange.MONTH) {
        matchesTime = joinDate.getMonth() === now.getMonth() && joinDate.getFullYear() === now.getFullYear();
      } else if (timeFilter === TimeRange.YEAR) {
        matchesTime = joinDate.getFullYear() === now.getFullYear();
      }
    }

    // O assinante só aparece se passar em TODAS as peneiras
    return matchesChannel && matchesStatus && matchesSearch && matchesTime;
  });

  // Estatísticas do Dashboard (Respeitam apenas o filtro de Canal do Header)
  const subscribersForStats = subscribers.filter(s => channelFilter === 'all' || s.channel === channelFilter);
  const stats = {
    totalRevenue: subscribersForStats.filter(s => s.status === SubscriptionStatus.ACTIVE).reduce((acc, curr) => acc + curr.planValue, 0),
    activeSubscribers: subscribersForStats.filter(s => s.status === SubscriptionStatus.ACTIVE).length,
    churnRate: subscribersForStats.length > 0 ? (subscribersForStats.filter(s => s.status === SubscriptionStatus.CANCELED).length / subscribersForStats.length) * 100 : 0,
    newThisMonth: subscribersForStats.filter(s => {
       const date = new Date(s.joinDate);
       const now = new Date();
       return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).length
  };

  // Handlers
  const handleLogin = (email: string) => {
    const admin = admins.find(a => a.email === email);
    if (admin) setCurrentUser(admin);
  };

  const handleSetup = (name: string, email: string) => {
    const newAdmin: AdminUser = {
      id: 'admin_1',
      name,
      email,
      role: AdminRole.OWNER,
      addedAt: new Date().toISOString()
    };
    setAdmins([newAdmin]);
    setCurrentUser(newAdmin);
  };

  const handleAddAdmin = (name: string, email: string) => {
    const newAdmin: AdminUser = {
      id: `admin_${Date.now()}`,
      name,
      email,
      role: AdminRole.EDITOR,
      addedAt: new Date().toISOString()
    };
    setAdmins([...admins, newAdmin]);
  };

  const handleRemoveAdmin = (id: string) => {
    setAdmins(admins.filter(a => a.id !== id));
  };

  const handleUpdateSubscriber = (id: string, status: SubscriptionStatus) => {
    setSubscribers(subscribers.map(s => s.id === id ? { ...s, status } : s));
  };

  const handleAddSubscriber = (newSub: Subscriber) => {
    setSubscribers([newSub, ...subscribers]);
  };

  const handleAddLog = (log: WebhookLog) => {
    setLogs([log, ...logs]);
  };

  const resetFilters = () => {
    setChannelFilter('all');
    setSubscriberFilter('all');
    setTimeFilter('all');
    setSearchQuery('');
  };

  const hasActiveFilters = channelFilter !== 'all' || subscriberFilter !== 'all' || timeFilter !== 'all' || searchQuery !== '';

  // Render Login if not authenticated
  if (!currentUser) {
    return (
      <LoginScreen 
        isSetupMode={admins.length === 0} 
        onLogin={handleLogin} 
        onSetup={handleSetup} 
      />
    );
  }

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 font-sans text-slate-900 dark:text-slate-100 flex ${isSidebarOpen ? 'overflow-hidden' : ''}`}>
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-800 border-r border-slate-100 dark:border-slate-700 transform transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:h-screen lg:overflow-y-auto`}>
        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
               C
             </div>
             <span className="font-bold text-xl tracking-tight">Comunidade<span className="text-indigo-600">Pro</span></span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-500">
            <X size={20} />
          </button>
        </div>

        <nav className="p-4 space-y-1">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300 font-medium' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-200'}`}
          >
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('subscribers')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'subscribers' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300 font-medium' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-200'}`}
          >
            <Users size={20} /> Assinantes
          </button>
          <button 
            onClick={() => setActiveTab('communication')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'communication' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300 font-medium' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-200'}`}
          >
            <MessageSquare size={20} /> Comunicados
          </button>
          <button 
            onClick={() => setActiveTab('simulator')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'simulator' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300 font-medium' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-200'}`}
          >
            <Activity size={20} /> Simulador
          </button>
          
          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700">
             <p className="px-4 text-xs font-bold text-slate-400 uppercase mb-2">Administração</p>
             <button 
              onClick={() => setActiveTab('team')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'team' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300 font-medium' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-200'}`}
            >
              <Shield size={20} /> Equipe
            </button>
             <button 
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300 font-medium' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-200'}`}
            >
              <Settings size={20} /> Configurações
            </button>
          </div>
        </nav>
        
        <div className="p-4 mt-auto">
           <button onClick={() => setCurrentUser(null)} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors">
              <LogOut size={16} /> Sair do Sistema
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-screen overflow-y-auto overflow-x-hidden">
        {/* Header */}
        <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur sticky top-0 z-40 border-b border-slate-100 dark:border-slate-700 px-8 py-4 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-slate-500">
                 <Menu size={24} />
              </button>
              <h1 className="text-xl font-bold text-slate-800 dark:text-white capitalize hidden md:block">
                 {activeTab === 'dashboard' ? 'Visão Geral' : 
                  activeTab === 'subscribers' ? 'Gestão de Assinantes' :
                  activeTab === 'communication' ? 'Central de Mensagens' :
                  activeTab === 'simulator' ? 'Laboratório de Testes' : 
                  activeTab === 'team' ? 'Controle de Acesso' : 'Configurações do Sistema'}
              </h1>
           </div>

           <div className="flex items-center gap-4">
               {/* GLOBAL CHANNEL FILTER - Controls the context for the whole app */}
               <div className="relative min-w-[180px]">
                  <Tv className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500 pointer-events-none" size={16} />
                  <select 
                    value={channelFilter}
                    onChange={(e) => setChannelFilter(e.target.value)}
                    className="w-full appearance-none bg-indigo-50 dark:bg-slate-700 border border-indigo-100 dark:border-slate-600 text-indigo-900 dark:text-white text-sm font-bold rounded-xl pl-10 pr-8 py-2.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer hover:bg-indigo-100 dark:hover:bg-slate-600 transition-colors"
                  >
                    <option value="all">📺 Todos os Canais</option>
                    {uniqueChannels.map(channelName => (
                      <option key={channelName} value={channelName}>{channelName}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 pointer-events-none" size={16} />
                </div>

              <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>

              <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                 {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              
              <div className="flex items-center gap-3">
                 <div className="text-right hidden md:block">
                    <p className="text-sm font-bold text-slate-800 dark:text-white">{currentUser.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{currentUser.role === AdminRole.OWNER ? 'Administrador Chefe' : 'Editor'}</p>
                 </div>
                 <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 flex items-center justify-center font-bold">
                    {currentUser.name.charAt(0)}
                 </div>
              </div>
           </div>
        </header>

        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  title="Receita Mensal" 
                  value={`R$ ${(stats.totalRevenue / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
                  icon={DollarSign} 
                  color="green" 
                  trend="+12.5%" 
                  trendUp={true} 
                />
                <StatCard 
                  title="Assinantes Ativos" 
                  value={stats.activeSubscribers} 
                  icon={Users} 
                  color="blue" 
                  trend="+5.2%" 
                  trendUp={true} 
                />
                <StatCard 
                  title="Taxa de Churn" 
                  value={`${stats.churnRate.toFixed(1)}%`} 
                  icon={UserMinus} 
                  color="red" 
                  trend="-0.8%" 
                  trendUp={true} 
                />
                <StatCard 
                  title="Novos (Mês)" 
                  value={stats.newThisMonth} 
                  icon={TrendingUp} 
                  color="purple" 
                  trend="+8" 
                  trendUp={true} 
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Receita Recorrente (MRR)</h3>
                    <RevenueChart isDarkMode={isDarkMode} selectedChannel={channelFilter} />
                 </div>
                 <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Crescimento da Base</h3>
                    <GrowthChart isDarkMode={isDarkMode} selectedChannel={channelFilter} />
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'subscribers' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Buscar por nome ou e-mail..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>

                {/* Status Filters */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
                  <button 
                    onClick={() => setSubscriberFilter('all')}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${subscriberFilter === 'all' ? 'bg-slate-800 text-white dark:bg-white dark:text-slate-900' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                  >
                    Todos
                  </button>
                  <button 
                    onClick={() => setSubscriberFilter(SubscriptionStatus.ACTIVE)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${subscriberFilter === SubscriptionStatus.ACTIVE ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700'}`}
                  >
                    <div className={`w-2 h-2 rounded-full ${subscriberFilter === SubscriptionStatus.ACTIVE ? 'bg-white' : 'bg-emerald-500'}`}></div>
                    Ativos
                  </button>
                  <button 
                    onClick={() => setSubscriberFilter(SubscriptionStatus.PAST_DUE)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${subscriberFilter === SubscriptionStatus.PAST_DUE ? 'bg-amber-500 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-amber-300 dark:hover:border-amber-700'}`}
                  >
                    <div className={`w-2 h-2 rounded-full ${subscriberFilter === SubscriptionStatus.PAST_DUE ? 'bg-white' : 'bg-amber-500'}`}></div>
                    Pendentes
                  </button>
                   <button 
                    onClick={() => setSubscriberFilter(SubscriptionStatus.CANCELED)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${subscriberFilter === SubscriptionStatus.CANCELED ? 'bg-rose-500 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-700'}`}
                  >
                     <div className={`w-2 h-2 rounded-full ${subscriberFilter === SubscriptionStatus.CANCELED ? 'bg-white' : 'bg-rose-500'}`}></div>
                    Cancelados
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {/* Channel Filter Replaced with Buttons */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                     <span className="text-xs font-bold text-slate-400 uppercase mr-1 hidden lg:block">Canais:</span>
                     <button
                        onClick={() => setChannelFilter('all')}
                        className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap
                            ${channelFilter === 'all'
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 ring-2 ring-offset-2 ring-indigo-500 ring-offset-slate-50 dark:ring-offset-slate-900 scale-105'
                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 hover:border-slate-300 dark:hover:bg-slate-700'
                            }`}
                      >
                          {channelFilter === 'all' && <span className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.6)] animate-pulse" />}
                          Todos
                      </button>
                      {uniqueChannels.map(channelName => (
                         <button
                            key={channelName}
                            onClick={() => setChannelFilter(channelName)}
                            className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap
                                ${channelFilter === channelName
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 ring-2 ring-offset-2 ring-indigo-500 ring-offset-slate-50 dark:ring-offset-slate-900 scale-105'
                                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 hover:border-slate-300 dark:hover:bg-slate-700'
                                }`}
                         >
                              {channelFilter === channelName && <span className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.6)] animate-pulse" />}
                              {channelName}
                         </button>
                      ))}
                  </div>

                  {/* Time Filter Dropdown */}
                  <div className="relative min-w-[150px]">
                    <select 
                      value={timeFilter}
                      onChange={(e) => setTimeFilter(e.target.value as TimeRange | 'all')}
                      className="w-full appearance-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium rounded-xl pl-4 pr-10 py-2.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                    >
                      <option value="all">📅 Todo Período</option>
                      <option value={TimeRange.TODAY}>Hoje</option>
                      <option value={TimeRange.WEEK}>Esta Semana</option>
                      <option value={TimeRange.MONTH}>Este Mês</option>
                      <option value={TimeRange.YEAR}>Este Ano</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                  </div>

                  {/* Clear Filters Button (Shows only if active) */}
                  {hasActiveFilters && (
                    <button 
                      onClick={resetFilters}
                      className="p-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl transition-all tooltip"
                      title="Limpar todos os filtros"
                    >
                      <RotateCcw size={18} />
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors duration-300">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50/50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
                      <tr>
                        <th className="px-6 py-5 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Usuário</th>
                        <th className="px-6 py-5 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-5 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Plano</th>
                        <th className="px-6 py-5 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Canal</th>
                        <th className="px-6 py-5 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Telegram</th>
                        <th className="px-6 py-5 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Entrada</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                      {filteredSubscribers.length > 0 ? (
                        filteredSubscribers.map((sub) => (
                          <tr key={sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group cursor-pointer">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-white dark:from-indigo-900 dark:to-slate-800 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold text-sm shadow-sm">
                                  {sub.name.charAt(0)}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{sub.name}</p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400">{sub.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                                sub.status === SubscriptionStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-900' :
                                sub.status === SubscriptionStatus.PAST_DUE ? 'bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-900' :
                                'bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full mr-2 ${
                                  sub.status === SubscriptionStatus.ACTIVE ? 'bg-emerald-500' :
                                  sub.status === SubscriptionStatus.PAST_DUE ? 'bg-amber-500' : 'bg-slate-500'
                                }`}></span>
                                {sub.status === SubscriptionStatus.ACTIVE ? 'Ativo' : sub.status === SubscriptionStatus.PAST_DUE ? 'Pendente' : 'Cancelado'}
                              </span>
                            </td>
                            <td className="px-6 py-4 relative group/tooltip">
                              <span className="text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-700 px-2 py-1 rounded-md cursor-help border-b border-dotted border-slate-300 dark:border-slate-600">
                                 R$ {(sub.planValue / 100).toFixed(2)}
                              </span>
                              
                              {/* TOOLTIP MAGICO - ATUALIZADO */}
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-slate-900 text-white text-xs rounded-xl py-3 px-4 opacity-0 group-hover/tooltip:opacity-100 transition-all duration-300 pointer-events-none z-50 shadow-xl shadow-slate-900/20 border border-slate-700 translate-y-2 group-hover/tooltip:translate-y-0">
                                <div className="font-bold mb-3 flex items-center gap-2 text-indigo-300 border-b border-slate-700 pb-2">
                                    <Calendar size={14} /> Detalhes da Assinatura
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-slate-300">
                                        <span>Último Pagamento:</span>
                                        <span className="font-mono text-white bg-slate-800 px-1.5 py-0.5 rounded">{new Date(sub.lastPaymentDate).toLocaleDateString('pt-BR')}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-emerald-400">
                                        <span>Próxima Cobrança:</span>
                                        <span className="font-mono font-bold bg-emerald-900/30 px-1.5 py-0.5 rounded">
                                            {(() => {
                                                const d = new Date(sub.lastPaymentDate);
                                                d.setDate(d.getDate() + 30);
                                                return d.toLocaleDateString('pt-BR');
                                            })()}
                                        </span>
                                    </div>
                                </div>
                                {/* Setinha do balão */}
                                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900"></div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded">
                                {sub.channel || 'Principal'}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                               <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full w-fit">
                                  <span className="text-xs font-medium">{sub.telegramHandle}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                              {new Date(sub.joinDate).toLocaleDateString('pt-BR')}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-slate-400 dark:text-slate-500">
                             <div className="flex flex-col items-center justify-center">
                                <Filter size={32} className="mb-2 opacity-50" />
                                <p>Nenhum assinante encontrado com estes filtros.</p>
                                <button onClick={resetFilters} className="mt-4 text-indigo-500 hover:text-indigo-600 text-sm font-bold">
                                  Limpar Filtros
                                </button>
                             </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'communication' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <CommunicationPanel subscribers={subscribers} />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <ConfigPanel config={config} onSave={setConfig} />
            </div>
          )}
          
          {activeTab === 'team' && currentUser && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <TeamPanel 
                 admins={admins} 
                 currentUserId={currentUser.id}
                 onAddAdmin={handleAddAdmin}
                 onRemoveAdmin={handleRemoveAdmin}
               />
            </div>
          )}

          {activeTab === 'simulator' && (
            <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-8 text-center md:text-left">
                 <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Simulador de Integração</h2>
                 <p className="text-slate-500 dark:text-slate-400 mt-2">Teste os fluxos do Stripe, Telegram e Mailchimp antes de rodar pra valer.</p>
              </div>
              <Simulator 
                subscribers={subscribers} 
                onUpdateSubscriber={handleUpdateSubscriber} 
                onAddSubscriber={handleAddSubscriber}
                onAddLog={handleAddLog} 
              />

              {/* Activity Log below simulator */}
               <div className="mt-8 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors duration-300">
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/80">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wide">Logs Gerados</h3>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-700 max-h-60 overflow-y-auto">
                  {logs.map((log) => (
                    <div key={log.id} className="p-4 flex items-start gap-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                       <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 shadow-sm ${
                        log.status === 'success' ? 'bg-green-500 shadow-green-200 dark:shadow-none' : 
                        log.status === 'error' ? 'bg-red-500 shadow-red-200 dark:shadow-none' : 'bg-blue-400'
                      }`}></div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                            log.source === 'stripe' ? 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800' :
                            log.source === 'telegram' ? 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800' :
                            'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800'
                          }`}>
                            {log.source}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">{log.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

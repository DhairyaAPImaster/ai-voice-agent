
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GeminiLiveController } from './services/geminiLiveService';
import { BusinessData, Message, ConnectionStatus, View, Theme } from './types';
import LandingPage from './components/LandingPage';
import AuthPages from './components/AuthPages';
import DatabasePage from './components/DatabasePage';
import ThemeToggle from './components/ThemeToggle';

const VoiceVisualizer: React.FC<{ active: boolean }> = ({ active }) => {
  return (
    <div className={`relative flex items-center justify-center transition-all duration-1000 ${active ? 'w-80 h-80 scale-110' : 'w-64 h-64 scale-100 opacity-60'}`}>
      {/* Outer Atmospheric Glow */}
      <div className={`absolute inset-0 rounded-full blur-[100px] transition-all duration-1000 ${active ? 'bg-blue-500/30 scale-150' : 'bg-slate-800/20 scale-100'}`} />
      
      {/* Wave Layers */}
      {[...Array(active ? 6 : 2)].map((_, i) => (
        <div
          key={i}
          className="wave-scribble"
          style={{
            animationDuration: `${(active ? 4 : 12) + i}s`,
            animationDelay: `${-i * 1.5}s`,
            opacity: active ? (0.1 + i * 0.05) : 0.1,
            borderColor: active ? (i % 2 === 0 ? '#3b82f6' : '#8b5cf6') : '#475569',
            borderWidth: active ? '2px' : '1px',
            transform: `rotate(${i * 60}deg) scale(${0.8 + (i * 0.1)})`,
          }}
        />
      ))}
      
      {/* The Central Core */}
      <div className={`relative w-40 h-40 rounded-full flex items-center justify-center overflow-hidden transition-all duration-1000 shadow-2xl ${
        active 
          ? 'bg-blue-600 shadow-[0_0_100px_rgba(37,99,235,0.6)] border-4 border-blue-400/50' 
          : 'bg-slate-900 border-2 border-slate-700 shadow-none'
      }`}>
        <div className={`absolute inset-0 bg-gradient-to-tr from-blue-700 via-blue-500 to-indigo-400 transition-opacity duration-1000 ${active ? 'opacity-100' : 'opacity-20'}`} />
        
        {/* Pulsing Interior */}
        <div className={`w-16 h-16 rounded-full bg-white/30 blur-xl transition-all duration-1000 ${active ? 'animate-pulse scale-150' : 'scale-50'}`} />
        
        {/* Subtle Scanline Effect */}
        <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(255,255,255,0.05)_50%,transparent_100%)] bg-[length:100%_4px] animate-[scan_2s_linear_infinite]" />
      </div>
      
      {/* Ping Ring for Active State */}
      {active && (
        <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping blur-md" />
      )}
    </div>
  );
};

const App: React.FC = () => {
  const [view, setView] = useState<View>('home');
  const [theme, setTheme] = useState<Theme>('system');
  const [user, setUser] = useState<{ email: string } | null>(null);
  
  const [businessData, setBusinessData] = useState<BusinessData>({
    companyName: 'Lumina Digital Agency',
    services: 'Website development, SEO optimization, and social media management.',
    operatingHours: 'Monday to Friday, 9:00 AM to 5:00 PM EST.',
    contactInfo: 'Email: hello@lumina-digital.com, Phone: 555-0123',
    customData: 'We offer a free 30-minute consultation for new clients. Our standard hourly rate is $150. We are currently fully booked for the next two weeks.',
    documents: []
  });

  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.IDLE);
  const [messages, setMessages] = useState<Message[]>([]);
  const controllerRef = useRef<GeminiLiveController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Theme management
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Auto-scroll chat history
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleTranscription = useCallback((role: 'user' | 'model', text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(7),
        role,
        text,
        timestamp: Date.now(),
      },
    ]);
  }, []);

  const toggleConnection = async () => {
    if (status === ConnectionStatus.CONNECTED) {
      controllerRef.current?.disconnect();
      setStatus(ConnectionStatus.IDLE);
      return;
    }

    setStatus(ConnectionStatus.CONNECTING);
    try {
      if (!controllerRef.current) {
        controllerRef.current = new GeminiLiveController();
      }

      const contextString = `
        Company: ${businessData.companyName}
        Hours: ${businessData.operatingHours}
        Services: ${businessData.services}
        Contact: ${businessData.contactInfo}
        Custom Knowledge: ${businessData.customData}
        Included Docs: ${businessData.documents.map(d => d.name).join(', ')}
      `;

      await controllerRef.current.connect(contextString, {
        onTranscription: handleTranscription,
        onStatusChange: (s) => setStatus(s as ConnectionStatus),
        onError: (err) => {
          alert(err);
          setStatus(ConnectionStatus.IDLE);
        },
      });
    } catch (err) {
      setStatus(ConnectionStatus.IDLE);
    }
  };

  const renderView = () => {
    switch (view) {
      case 'home':
        return <LandingPage onGetStarted={() => user ? setView('dashboard') : setView('auth')} />;
      case 'auth':
        return <AuthPages onSuccess={() => { setUser({ email: 'demo@user.com' }); setView('dashboard'); }} />;
      case 'database':
        return (
          <div className="max-w-7xl mx-auto w-full p-4 lg:p-8 animate-reveal">
            <DatabasePage 
              data={businessData} 
              setData={setBusinessData} 
              isLive={status !== ConnectionStatus.IDLE}
            />
          </div>
        );
      case 'dashboard':
        return (
          <div className="max-w-4xl mx-auto w-full p-4 lg:p-8 flex flex-col gap-6 animate-reveal">
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col min-h-[780px]">
              {/* Main Interaction Area */}
              <div className="bg-slate-950 p-12 lg:p-16 flex flex-col items-center justify-center gap-16 relative overflow-hidden h-[540px]">
                {/* Background Atmosphere */}
                <div className={`absolute inset-0 transition-opacity duration-1000 ${status === ConnectionStatus.CONNECTED ? 'opacity-40' : 'opacity-10'}`}>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle,rgba(59,130,246,0.15)_0%,transparent_70%)]" />
                </div>

                <VoiceVisualizer active={status === ConnectionStatus.CONNECTED} />

                <button
                  onClick={toggleConnection}
                  disabled={status === ConnectionStatus.CONNECTING}
                  className={`px-16 py-5 rounded-2xl font-black text-white transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 z-10 text-xl tracking-tight shadow-2xl ${
                    status === ConnectionStatus.CONNECTED 
                      ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20' 
                      : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30'
                  }`}
                >
                  {status === ConnectionStatus.CONNECTED ? 'End Conversation' : 'Start Session'}
                </button>
              </div>

              {/* Enhanced Live Transcription Panel */}
              <div className="flex-1 p-8 lg:p-12 flex flex-col h-0 overflow-hidden bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full ${status === ConnectionStatus.CONNECTED ? 'bg-green-500 animate-pulse' : 'bg-slate-300 dark:bg-slate-700'}`} />
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Live Stream Transcript</h4>
                  </div>
                  {status === ConnectionStatus.CONNECTED && (
                    <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full uppercase tracking-widest">Active Link</span>
                  )}
                </div>
                <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-8 pr-4 custom-scrollbar">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center opacity-40">
                      <svg className="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                      <p className="italic text-sm">Waiting for voice input...</p>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] font-black text-slate-400 mb-2 px-1 tracking-widest uppercase">{msg.role === 'user' ? 'Caller' : 'Agent'}</span>
                        <div className={`max-w-[85%] px-6 py-4 rounded-3xl text-sm leading-relaxed shadow-sm ${
                          msg.role === 'user' 
                            ? 'bg-blue-600 text-white rounded-tr-none' 
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200 dark:border-slate-700'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-500">
      <nav className="fixed top-0 left-0 right-0 h-20 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 z-[100]">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-12">
            <button onClick={() => setView('home')} className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center transition-transform group-hover:rotate-12 shadow-lg shadow-blue-500/20">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-xl font-black tracking-tight">VoiceStream</span>
            </button>
            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => setView('home')} className={`text-sm font-bold transition-colors ${view === 'home' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}>Home</button>
              {user && (
                <>
                  <button onClick={() => setView('dashboard')} className={`text-sm font-bold transition-colors ${view === 'dashboard' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}>Dashboard</button>
                  <button onClick={() => setView('database')} className={`text-sm font-bold transition-colors ${view === 'database' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}>Knowledge Base</button>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle theme={theme} setTheme={setTheme} />
            {user ? (
              <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800">
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-300 dark:border-slate-700">
                  <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="avatar" />
                </div>
                <button onClick={() => { setUser(null); setView('home'); }} className="text-xs font-bold text-red-500 hover:text-red-400 transition-colors">Sign Out</button>
              </div>
            ) : (
              <button onClick={() => setView('auth')} className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold transition-all hover:scale-105 active:scale-95">
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 mt-20">
        {renderView()}
      </main>
    </div>
  );
};

export default App;

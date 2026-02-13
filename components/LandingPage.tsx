
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GeminiLiveController } from '../services/geminiLiveService';
import { ConnectionStatus } from '../types';

interface Props {
  onGetStarted: () => void;
}

const FAQItem: React.FC<{ question: string; answer: string }> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-slate-200 dark:border-slate-800 py-6">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left group"
      >
        <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 transition-colors">
          {question}
        </h4>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${isOpen ? 'bg-blue-600 text-white rotate-180' : 'bg-slate-100 dark:bg-slate-800'}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" /></svg>
        </div>
      </button>
      {isOpen && (
        <p className="mt-4 text-slate-600 dark:text-slate-400 leading-relaxed text-sm animate-reveal">
          {answer}
        </p>
      )}
    </div>
  );
};

const RevenueLeakageTracker: React.FC = () => {
  const [revenue, setRevenue] = useState(1420.50);
  const [days, setDays] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setDays(d => d + 1);
      // Realistic growth: $40 to $120 per "day" (second) - representing lost leads/time
      setRevenue(r => r + (Math.random() * 80 + 40));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/5 shadow-2xl backdrop-blur-sm">
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Duration Unprotected</div>
          <div className="text-4xl font-black text-white tabular-nums flex items-baseline gap-2">
            {days} <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Days</span>
          </div>
        </div>
        <div className="bg-red-500/10 p-6 rounded-3xl border border-red-500/20 shadow-2xl backdrop-blur-sm">
          <div className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-1">Potential Lost Revenue</div>
          <div className="text-3xl font-black text-red-500 tabular-nums truncate">
            ${revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 px-2">
        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
        <p className="text-[10px] text-slate-500 italic font-medium tracking-tight">Real-time projection based on industry averages for missed inbound leads.</p>
      </div>
    </div>
  );
};

const HomeVoicePreview: React.FC = () => {
  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.IDLE);
  const controllerRef = useRef<GeminiLiveController | null>(null);
  const [lastText, setLastText] = useState("");

  const toggleDemo = async () => {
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

      const salesContext = `
        Company: VoiceStream AI
        About: We are the world's leading AI voice assistant platform for businesses.
        Features: Zero latency (<200ms), 24/7 availability, custom database grounding, multilingual (40+ languages).
        Pricing: Starts at $49/month for small businesses. Enterprise plans are custom.
        Technology: Built on the Gemini 2.5 Flash Native Audio API.
        Greeting: "Hello! I'm the VoiceStream demo agent. Ask me anything about how our technology works or our pricing!"
      `;

      await controllerRef.current.connect(salesContext, {
        onTranscription: (role, text) => {
          if (role === 'model') setLastText(text);
        },
        onStatusChange: (s) => setStatus(s as ConnectionStatus),
        onError: (err) => {
          console.error(err);
          setStatus(ConnectionStatus.IDLE);
        },
      });
    } catch (err) {
      setStatus(ConnectionStatus.IDLE);
    }
  };

  return (
    <div className="bg-[#050914] rounded-[3rem] p-1 border border-slate-800 shadow-2xl overflow-hidden max-w-2xl mx-auto w-full group">
      <div className="p-8 lg:p-12 space-y-8 flex flex-col items-center">
        <div className="flex items-center justify-between w-full">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Interactive Voice Demo</div>
        </div>

        <div className="relative">
          <div className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-1000 relative ${status === ConnectionStatus.CONNECTED ? 'scale-110' : 'scale-100 opacity-40 grayscale'}`}>
            <div className={`absolute inset-0 rounded-full blur-3xl transition-opacity duration-1000 ${status === ConnectionStatus.CONNECTED ? 'bg-blue-500/30' : 'bg-slate-800/10'}`} />
            <div className={`w-32 h-32 rounded-full flex items-center justify-center relative z-10 overflow-hidden ${status === ConnectionStatus.CONNECTED ? 'bg-blue-600 shadow-[0_0_50px_rgba(37,99,235,0.5)]' : 'bg-slate-900'}`}>
              <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(255,255,255,0.05)_50%,transparent_100%)] bg-[length:100%_4px] animate-[scan_2s_linear_infinite]" />
              {status === ConnectionStatus.CONNECTED && (
                <div className="w-12 h-12 bg-white/20 blur-xl animate-pulse" />
              )}
            </div>
            {status === ConnectionStatus.CONNECTED && (
               <div className="absolute inset-0 rounded-full border border-blue-500/50 animate-[ping_3s_linear_infinite]" />
            )}
          </div>
        </div>

        <div className="text-center space-y-4">
           {status === ConnectionStatus.CONNECTED ? (
             <p className="text-slate-300 font-medium text-sm animate-reveal h-12 flex items-center justify-center">
               {lastText || "Listening for your questions..."}
             </p>
           ) : (
             <p className="text-slate-500 text-sm h-12 flex items-center justify-center italic">
               Try it yourself. Ask about features, latency, or setup.
             </p>
           )}
           
           <button
             onClick={toggleDemo}
             className={`px-12 py-5 rounded-2xl font-black text-white transition-all transform hover:scale-105 active:scale-95 shadow-2xl z-20 ${
               status === ConnectionStatus.CONNECTED 
                ? 'bg-red-500 shadow-red-500/20' 
                : 'bg-blue-600 shadow-blue-500/30'
             }`}
           >
             {status === ConnectionStatus.CONNECTED ? 'Stop Demo' : 'Talk to Our AI Rep'}
           </button>
        </div>
      </div>
    </div>
  );
};

const ActiveSystemMonitor: React.FC = () => {
  return (
    <div className="relative group perspective-2000">
      <div className="absolute -inset-10 bg-blue-600/10 blur-[120px] rounded-full opacity-30 group-hover:opacity-60 transition-opacity duration-1000" />
      <div className="relative bg-[#02040a] rounded-[3.5rem] p-12 border border-slate-800/60 shadow-[0_40px_100px_-20px_rgba(0,0,0,1)] overflow-hidden transition-all duration-700 hover:scale-[1.01]">
        <div className="flex items-center justify-between mb-12">
          <div className="flex gap-3">
            <div className="w-4 h-4 rounded-full bg-[#FF5F56] shadow-[0_0_10px_rgba(255,95,86,0.3)]" />
            <div className="w-4 h-4 rounded-full bg-[#FFBD2E] shadow-[0_0_10px_rgba(255,189,46,0.3)]" />
            <div className="w-4 h-4 rounded-full bg-[#27C93F] shadow-[0_0_10px_rgba(39,201,63,0.3)]" />
          </div>
          <div className="flex items-center gap-4">
             <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
             <div className="text-[11px] font-black text-slate-400 uppercase tracking-[0.5em] font-sans">
              ACTIVE SYSTEM MONITOR
            </div>
          </div>
        </div>
        <div className="space-y-8">
          <div className="h-16 bg-slate-900/20 rounded-[1.5rem] border border-white/5 flex items-center justify-between px-8">
            <div className="flex gap-2 h-1.5 w-full max-w-[40%]">
              {[...Array(24)].map((_, i) => (
                <div key={i} className={`flex-1 rounded-full ${i < 15 ? 'bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.4)]' : 'bg-slate-800/60'}`} />
              ))}
            </div>
            <div className="text-[10px] font-black text-blue-500/80 tracking-widest uppercase">Encryption: AES-256</div>
          </div>
          <div className="relative h-64 bg-slate-900/10 rounded-[2.5rem] border border-white/5 flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 flex flex-col justify-between py-12 opacity-[0.05]">
               <div className="h-[1px] w-full bg-slate-500" />
               <div className="h-[1px] w-full bg-slate-500" />
               <div className="h-[1px] w-full bg-slate-500" />
               <div className="h-[1px] w-full bg-slate-500" />
            </div>
            <div className="absolute left-12 right-12 h-[1px] bg-blue-600/30 shadow-[0_0_20px_rgba(37,99,235,0.5)]" />
            <svg className="absolute inset-0 w-full h-full p-12" viewBox="0 0 400 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id="glowWave" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0" />
                  <stop offset="50%" stopColor="#3B82F6" stopOpacity="1" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                </linearGradient>
                <filter id="waveBlur" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="1.5" result="blur" />
                </filter>
              </defs>
              <path 
                d="M0 50 L140 50 L150 20 L165 80 L180 10 L200 90 L220 30 L235 70 L250 50 L400 50" 
                fill="none" 
                stroke="url(#glowWave)" 
                strokeWidth="2.5"
                strokeLinecap="round"
                filter="url(#waveBlur)"
              >
                <animate attributeName="d" 
                  values="M0 50 L140 50 L150 20 L165 80 L180 10 L200 90 L220 30 L235 70 L250 50 L400 50;
                          M0 50 L140 50 L150 40 L165 60 L180 30 L200 70 L220 40 L235 60 L250 50 L400 50;
                          M0 50 L140 50 L150 20 L165 80 L180 10 L200 90 L220 30 L235 70 L250 50 L400 50" 
                  dur="1.2s" repeatCount="indefinite" />
              </path>
            </svg>
            <div className="z-10 absolute bottom-8 text-[9px] font-black text-slate-500 uppercase tracking-[0.7em]">NEURAL PROCESSING WAVEFORM</div>
          </div>
          <div className="grid grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-900/30 rounded-[1.5rem] border border-white/5 p-5 flex flex-col justify-between overflow-hidden group/sub">
                <div className="flex items-center justify-between">
                   <div className="w-2 h-2 rounded-full bg-blue-500/30" />
                   <div className="text-[8px] font-black text-slate-600 tracking-widest uppercase">NODE {i+1}</div>
                </div>
                <div className="flex items-end gap-1.5 h-8">
                  {[...Array(6)].map((_, j) => (
                    <div 
                      key={j} 
                      className="flex-1 bg-blue-600/10 rounded-t-md transition-all duration-700"
                      style={{ 
                        height: `${Math.random() * 80 + 20}%`,
                        opacity: 0.2 + (j * 0.1),
                        animation: `pulse 1.5s ease-in-out ${j * 0.2}s infinite`
                      }} 
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(255,255,255,0.01)_50%,transparent_100%)] bg-[length:100%_4px] pointer-events-none animate-[scan_8s_linear_infinite] opacity-60" />
      </div>
    </div>
  );
};

const LandingPage: React.FC<Props> = ({ onGetStarted }) => {
  const scrollRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    scrollRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });
    return () => observer.disconnect();
  }, []);

  const addToRefs = (el: HTMLElement | null) => {
    if (el && !scrollRefs.current.includes(el)) {
      scrollRefs.current.push(el);
    }
  };

  return (
    <div className="overflow-x-hidden selection:bg-blue-100 selection:text-blue-900">
      <section className="relative pt-24 pb-40 md:pt-40 md:pb-64 flex flex-col items-center">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl -z-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/10 blur-[150px] rounded-full animate-float"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-500/10 blur-[150px] rounded-full animate-float" style={{ animationDelay: '2s' }}></div>
        </div>
        <div className="max-w-5xl px-6 text-center">
          <header className="space-y-6 animate-reveal">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-100/80 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-black tracking-widest uppercase mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              The Future of Business Voice is Here
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9] mb-8">
              Handle Every Call <br />
              <span className="text-blue-600 italic">With Intelligence.</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-12 max-w-3xl mx-auto font-medium leading-relaxed">
              Experience the world's most natural AI voice concierge. Built on Gemini Live technology for <strong>zero-latency</strong>, <strong>24/7</strong> automated customer excellence.
            </p>
            <div className="flex flex-col sm:flex-row gap-5 justify-center">
              <button
                onClick={onGetStarted}
                className="px-10 py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-lg shadow-2xl shadow-blue-500/30 transition-all hover:scale-105 active:scale-95"
              >
                Start Your AI Agent
              </button>
              <button className="px-10 py-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-2xl font-black text-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-xl">
                View Enterprise Pricing
              </button>
            </div>
          </header>
          <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 animate-reveal" style={{ animationDelay: '0.4s' }}>
            {[
              { label: 'Latency', val: '< 200ms' },
              { label: 'Uptime', val: '99.99%' },
              { label: 'Accuracy', val: '98.5%' },
              { label: 'Language', val: 'Global' }
            ].map((stat, i) => (
              <div key={i} className="text-center group">
                <div className="text-3xl font-black text-slate-900 dark:text-white mb-1 group-hover:text-blue-600 transition-colors">{stat.val}</div>
                <div className="text-[10px] uppercase font-black tracking-widest text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section ref={addToRefs} className="py-32 bg-slate-100 dark:bg-slate-900/20 reveal-on-scroll">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-12">
              <div className="space-y-4">
                <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                  Missed Calls are <br />
                  <span className="text-red-500">Missed Revenue.</span>
                </h2>
                <p className="text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                  Traditional receptionists are expensive and limited by human capacity. Every ring that goes to voicemail is a potential customer lost. <strong>Stop the bleed today.</strong>
                </p>
              </div>
              <RevenueLeakageTracker />
              <div className="space-y-6 pt-4">
                <ul className="space-y-4">
                  {[
                    'Capture 100% of incoming leads instantly.',
                    'Reduce operational overhead by up to 80%.',
                    'Native-level fluency in over 40 languages.',
                    'Seamless sync with your existing CRM tools.'
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 font-bold text-slate-700 dark:text-slate-300">
                      <div className="w-6 h-6 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="relative">
              <ActiveSystemMonitor />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive AI Preview Section */}
      <section ref={addToRefs} className="py-32 reveal-on-scroll">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-16">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tighter">Meet Your New <span className="text-blue-600">Sales Assistant.</span></h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium">Don't take our word for it. Speak with our demo representative right here and experience the zero-latency difference.</p>
          </div>
          <HomeVoicePreview />
        </div>
      </section>

      <section ref={addToRefs} className="py-32 bg-slate-50 dark:bg-slate-950/20 reveal-on-scroll border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20 space-y-4">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white">Built for Your Vertical.</h2>
            <p className="text-slate-500 dark:text-slate-400 text-lg font-medium">Tailored AI models that understand the nuances of your business.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { 
                title: 'Professional Services', 
                desc: 'Automate appointment scheduling for Law Firms, Accountants, and Consultants.',
                icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' 
              },
              { 
                title: 'E-commerce & Retail', 
                desc: 'Handle order tracking, product inquiries, and return requests 24/7.',
                icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z' 
              },
              { 
                title: 'Healthcare & Wellness', 
                desc: 'Secure patient triage and recurring appointment reminders via natural voice.',
                icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' 
              }
            ].map((s, i) => (
              <article key={i} className="group p-10 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 transition-all hover:-translate-y-2 shadow-xl shadow-slate-200/50 dark:shadow-none">
                <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center text-white mb-8 group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/30">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={s.icon} /></svg>
                </div>
                <h3 className="text-2xl font-black mb-4 text-slate-900 dark:text-white">{s.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">{s.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section ref={addToRefs} className="py-32 bg-slate-50 dark:bg-slate-950 reveal-on-scroll">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Frequently Asked Questions</h2>
            <p className="text-slate-500 font-medium">Everything you need to know about the most advanced voice AI platform.</p>
          </div>
          <div className="space-y-4">
            <FAQItem 
              question="What is the latency of VoiceStream AI?" 
              answer="VoiceStream AI utilizes the latest Gemini Live API architecture, delivering human-like response times of under 200ms. This ensures conversations feel fluid and natural."
            />
            <FAQItem 
              question="How do I ingest my business data?" 
              answer="You can upload PDFs, Word documents, JSON files, or simply paste text directly. Our system instantly vectorizes this information for context-aware answers."
            />
            <FAQItem 
              question="Is the AI voice assistant multilingual?" 
              answer="Yes. VoiceStream AI supports over 40 languages and dozens of regional accents."
            />
          </div>
        </div>
      </section>

      <footer className="py-24 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-16">
          <div className="col-span-2 md:col-span-1 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <span className="text-xl font-black tracking-tight">VoiceStream</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Pioneering the next generation of voice intelligence for the modern enterprise.
            </p>
          </div>
          <div>
            <h4 className="font-black mb-8 text-blue-600 uppercase tracking-widest text-xs">AI Technology</h4>
            <ul className="space-y-4 text-sm font-bold text-slate-500 dark:text-slate-400">
              <li><a href="#" className="hover:text-blue-600 transition-colors">Gemini Live API</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Low-Latency Audio</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-black mb-8 text-blue-600 uppercase tracking-widest text-xs">Solutions</h4>
            <ul className="space-y-4 text-sm font-bold text-slate-500 dark:text-slate-400">
              <li><a href="#" className="hover:text-blue-600 transition-colors">24/7 Receptionist</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">AI Sales Agent</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-black mb-8 text-blue-600 uppercase tracking-widest text-xs">Compliance</h4>
            <ul className="space-y-4 text-sm font-bold text-slate-500 dark:text-slate-400">
              <li><a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

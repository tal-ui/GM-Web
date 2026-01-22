import React, { useState, useEffect } from 'react';
import { Globe, ArrowRight, Check, Star, Car, Send, Sparkles, X, ChevronDown, Anchor, ShieldCheck, FileCheck, Key } from 'lucide-react';
import { DICTIONARY } from './constants';
import { Language, CarRecommendation } from './types';
import ParticlesBackground from './components/ParticlesBackground';
import Chatbot from './components/Chatbot';
import Inventory from './components/Inventory';
import { polishEmailDraft, getCarRecommendations } from './services/geminiService';
import { checkConnection } from './services/supabaseService';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const [scrolled, setScrolled] = useState(false);
  const [isMatchmakerOpen, setIsMatchmakerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [connectionStatus, setConnectionStatus] = useState<{ connected: boolean; message?: string } | null>(null);
  
  // Contact Form State
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isPolishing, setIsPolishing] = useState(false);

  // Matchmaker State
  const [matchDescription, setMatchDescription] = useState('');
  const [recommendations, setRecommendations] = useState<CarRecommendation[]>([]);
  const [isMatching, setIsMatching] = useState(false);

  const t = DICTIONARY[lang];
  const isRTL = lang === 'he';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
      
      // Update active section based on scroll position
      const sections = ['home', 'inventory', 'services', 'process', 'contact'];
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 150 && rect.bottom >= 150) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Check Supabase Connection on Mount
    const verifyConnection = async () => {
        const status = await checkConnection();
        setConnectionStatus(status);
        if (!status.connected) {
            console.warn('Backend Connection Status:', status.message);
        }
    };
    verifyConnection();
  }, []);

  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang, isRTL]);

  const toggleLang = () => setLang(prev => prev === 'en' ? 'he' : 'en');

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 100; // Increased offset for larger navbar
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const handlePolish = async () => {
    if (!contactForm.message) return;
    setIsPolishing(true);
    const polished = await polishEmailDraft(contactForm.message, lang);
    setContactForm(prev => ({ ...prev, message: polished }));
    setIsPolishing(false);
  };

  const handleMatchmaking = async () => {
    if (!matchDescription) return;
    setIsMatching(true);
    const results = await getCarRecommendations(matchDescription, lang);
    setRecommendations(results);
    setIsMatching(false);
  };

  const navLinks = [
    { id: 'home', label: t.nav.home },
    { id: 'inventory', label: t.nav.inventory },
    { id: 'services', label: t.nav.services },
    { id: 'process', label: t.nav.process },
  ];

  const logoUrl = "https://qddcucpsftesnuhfblkm.supabase.co/storage/v1/object/public/public.marketing.assets/Gem%20Black-10%20(2).png";

  return (
    <div className={`min-h-screen ${lang === 'he' ? 'font-hebrew' : ''} text-white selection:bg-blue-500/30`}>
      <ParticlesBackground />
      
      {/* Navbar */}
      <nav className={`fixed w-full top-0 z-50 transition-all duration-500 ease-in-out ${scrolled ? 'bg-[#050507]/90 backdrop-blur-xl border-b border-white/5 py-3' : 'py-8 bg-transparent'}`}>
        <div className="container mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center cursor-pointer group" onClick={() => scrollToSection('home')}>
            <img 
              src={logoUrl} 
              alt="Gem Motors" 
              className={`w-auto object-contain transition-all duration-500 ease-in-out group-hover:scale-105 ${scrolled ? 'h-10 md:h-12' : 'h-20 md:h-32'}`}
            />
          </div>

          <div className="hidden md:flex items-center gap-12 text-lg font-medium">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className={`transition-colors duration-300 ${activeSection === link.id ? 'text-white border-b-2 border-blue-500' : 'text-gray-400 hover:text-white'}`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={toggleLang}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition border border-white/10 px-3 py-1.5 rounded-full"
            >
              <Globe size={14} />
              {lang.toUpperCase()}
            </button>
            <button 
              onClick={() => setIsMatchmakerOpen(true)}
              className="hidden sm:block bg-white text-black px-6 py-2.5 rounded-full text-sm font-bold hover:bg-blue-500 hover:text-white transition-all duration-300 shadow-lg hover:shadow-blue-500/20"
            >
              {t.nav.consultation}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative h-screen flex items-center justify-center px-6 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center z-10 space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs tracking-widest uppercase mb-4 animate-fade-in">
            Importing Dreams, Delivering Excellence
          </div>
          <h1 className="text-5xl md:text-7xl font-bold leading-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-500 pb-2">
            {t.hero.title}
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto font-light leading-relaxed">
            {t.hero.subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <button 
              onClick={() => scrollToSection('inventory')}
              className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full font-medium overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(59,130,246,0.5)]"
            >
               <span className="relative z-10 flex items-center gap-2">
                 {t.hero.startBtn} <ArrowRight size={18} className={`transition-transform group-hover:translate-x-1 ${isRTL ? 'rotate-180 group-hover:-translate-x-1' : ''}`} />
               </span>
            </button>
            <button 
              onClick={() => setIsMatchmakerOpen(true)}
              className="px-8 py-4 bg-white/5 border border-white/10 backdrop-blur-sm rounded-full font-medium hover:bg-white/10 transition flex items-center gap-2"
            >
              <Sparkles size={18} className="text-purple-400" />
              {t.hero.matchBtn}
            </button>
          </div>
        </div>
        
        {/* Abstract Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce opacity-50 cursor-pointer" onClick={() => scrollToSection('inventory')}>
          <ChevronDown size={24} />
        </div>
      </section>

      {/* Inventory Section */}
      <Inventory lang={lang} />

      {/* Services Grid */}
      <section id="services" className="py-24 relative bg-black/40">
        <div className="container mx-auto px-6">
          <div className="mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t.services.title}</h2>
            <div className="w-20 h-1 bg-gradient-to-r from-blue-600 to-purple-600"></div>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Globe, title: t.services.sourcing, desc: t.services.sourcingDesc, color: "text-blue-400" },
              { icon: Anchor, title: t.services.logistics, desc: t.services.logisticsDesc, color: "text-purple-400" },
              { icon: ShieldCheck, title: t.services.tax, desc: t.services.taxDesc, color: "text-green-400" },
              { icon: Key, title: t.services.vip, desc: t.services.vipDesc, color: "text-yellow-400" },
            ].map((service, idx) => (
              <div key={idx} className="group p-8 rounded-2xl bg-white/[0.03] border border-white/[0.05] hover:border-white/20 hover:bg-white/[0.05] transition duration-500">
                <div className={`p-4 rounded-xl bg-white/5 w-fit mb-6 ${service.color} group-hover:scale-110 transition duration-500`}>
                  <service.icon size={28} />
                </div>
                <h3 className="text-xl font-bold mb-3">{service.title}</h3>
                <p className="text-gray-400 leading-relaxed text-sm">
                  {service.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Process */}
      <section id="process" className="py-24 bg-[#050507]">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t.process.title}</h2>
            <p className="text-gray-400">Simple, transparent, and completely tailored to you.</p>
          </div>

          <div className="relative max-w-4xl mx-auto">
            {/* Center Line */}
            <div className="absolute left-[20px] md:left-1/2 top-0 h-full w-px bg-gradient-to-b from-blue-600/0 via-blue-600/50 to-blue-600/0"></div>

            {[
              { title: t.process.step1, desc: t.process.step1Desc, num: "01" },
              { title: t.process.step2, desc: t.process.step2Desc, num: "02" },
              { title: t.process.step3, desc: t.process.step3Desc, num: "03" },
              { title: t.process.step4, desc: t.process.step4Desc, num: "04" },
            ].map((step, idx) => (
              <div key={idx} className={`relative flex items-center gap-8 mb-16 md:mb-24 ${idx % 2 === 0 ? (isRTL ? 'md:flex-row' : 'md:flex-row-reverse') : (isRTL ? 'md:flex-row-reverse' : 'md:flex-row')}`}>
                
                {/* Content */}
                <div className={`flex-1 pl-16 md:pl-0 ${idx % 2 === 0 ? (isRTL ? 'md:text-right md:pr-12' : 'md:text-left md:pl-12') : (isRTL ? 'md:text-left md:pl-12' : 'md:text-right md:pr-12')}`}>
                  <span className="text-sm font-bold text-blue-500 mb-2 block tracking-widest">STEP {step.num}</span>
                  <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                  <p className="text-gray-400">{step.desc}</p>
                </div>

                {/* Dot */}
                <div className="absolute left-[20px] md:left-1/2 -translate-x-1/2 w-10 h-10 bg-[#050507] border border-blue-500/50 rounded-full flex items-center justify-center z-10">
                    <div className="w-3 h-3 bg-blue-500 rounded-full shadow-[0_0_10px_#3b82f6]"></div>
                </div>

                {/* Empty Space for Grid */}
                <div className="flex-1 hidden md:block"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-900/10 blur-[100px] pointer-events-none"></div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-2xl mx-auto bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-12">
            <h2 className="text-3xl font-bold mb-8 text-center">{t.contact.title}</h2>
            
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm text-gray-400 ml-1">{t.contact.namePlaceholder}</label>
                  <input 
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                    className="w-full bg-[#050507]/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-400 ml-1">{t.contact.emailPlaceholder}</label>
                  <input 
                    type="email" 
                    value={contactForm.email}
                    onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                    className="w-full bg-[#050507]/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm text-gray-400 ml-1">{t.contact.messagePlaceholder}</label>
                  <button 
                    onClick={handlePolish}
                    disabled={isPolishing || !contactForm.message}
                    className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition disabled:opacity-50"
                  >
                    <Sparkles size={12} />
                    {isPolishing ? 'Polishing...' : t.contact.aiPolishBtn}
                  </button>
                </div>
                <textarea 
                  rows={4}
                  value={contactForm.message}
                  onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                  className="w-full bg-[#050507]/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition resize-none"
                />
              </div>

              <button className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition">
                {t.contact.sendBtn}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Matchmaker Modal */}
      {isMatchmakerOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsMatchmakerOpen(false)} />
          
          <div className="relative w-full max-w-2xl bg-[#0F0F13] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-fade-in">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-purple-900/20 to-blue-900/20">
              <div className="flex items-center gap-2">
                <Sparkles className="text-purple-400" />
                <h3 className="text-xl font-bold">{t.matchmaker.modalTitle}</h3>
              </div>
              <button onClick={() => setIsMatchmakerOpen(false)} className="text-gray-400 hover:text-white transition">
                <X />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              {recommendations.length === 0 ? (
                <div className="space-y-6">
                  <p className="text-gray-300 text-lg font-light">{t.matchmaker.modalSubtitle}</p>
                  <textarea 
                    value={matchDescription}
                    onChange={(e) => setMatchDescription(e.target.value)}
                    placeholder={t.matchmaker.inputPlaceholder}
                    className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-purple-500 transition resize-none"
                  />
                  <button 
                    onClick={handleMatchmaking}
                    disabled={isMatching || !matchDescription}
                    className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-bold hover:shadow-[0_0_20px_rgba(147,51,234,0.3)] transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isMatching ? (
                        <>
                           <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                           {t.matchmaker.analyzing}
                        </>
                    ) : (
                        t.matchmaker.analyzeBtn
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h4 className="text-lg font-semibold text-gray-300">Our Recommendations</h4>
                    <button 
                        onClick={() => setRecommendations([])} 
                        className="text-xs text-gray-500 hover:text-white"
                    >
                        Reset
                    </button>
                  </div>
                  <div className="space-y-4">
                    {recommendations.map((car, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/10 rounded-xl p-4 flex gap-4 animate-fade-in" style={{animationDelay: `${idx * 150}ms`}}>
                        <div className="h-12 w-12 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                          <Car size={20} className="text-gray-300" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-lg">{car.make} {car.model}</span>
                            <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-gray-400">{car.year}</span>
                          </div>
                          <div className="text-blue-400 text-sm font-mono mb-2">{car.estimatedPrice}</div>
                          <p className="text-sm text-gray-400 leading-relaxed">{car.reason}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setIsMatchmakerOpen(false)} className="w-full py-3 bg-white/10 rounded-xl hover:bg-white/20 transition">
                    {t.matchmaker.closeBtn}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Chatbot lang={lang} onToggleLang={toggleLang} />

      {/* Connection Status Indicator */}
      <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/5 text-[10px] text-gray-400 font-mono pointer-events-none select-none">
        <div className={`w-1.5 h-1.5 rounded-full ${connectionStatus?.connected ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-amber-500'}`} />
        {connectionStatus?.connected ? 'SYSTEM: ONLINE' : 'SYSTEM: DEMO MODE'}
      </div>
    </div>
  );
};

export default App;
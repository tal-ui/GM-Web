import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, ExternalLink, Loader2, Globe } from 'lucide-react';
import { marked } from 'marked';
import { chatWithConcierge } from '../services/geminiService';
import { Message, Language } from '../types';
import { DICTIONARY } from '../constants';

interface ChatbotProps {
  lang: Language;
  onToggleLang: () => void;
}

const MAX_CHARS = 500;

const Chatbot: React.FC<ChatbotProps> = ({ lang, onToggleLang }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 'init', role: 'model', text: DICTIONARY[lang].chat.welcome }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const t = DICTIONARY[lang];

  useEffect(() => {
    // Reset welcome message on lang change if it's the only message
    if (messages.length === 1 && messages[0].id === 'init') {
        setMessages([{ id: 'init', role: 'model', text: DICTIONARY[lang].chat.welcome }]);
    }
  }, [lang, messages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Format history for API
    const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
    }));

    const response = await chatWithConcierge(input, history);
    
    const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        sources: response.sources
    };

    setMessages(prev => [...prev, botMsg]);
    setLoading(false);
  };

  const renderMarkdown = (text: string) => {
    return { __html: marked.parse(text) };
  };

  return (
    <div className={`fixed bottom-6 ${lang === 'he' ? 'left-6' : 'right-6'} z-50 flex flex-col items-end gap-4`}>
      {isOpen && (
        <div className="w-[350px] sm:w-[400px] h-[500px] bg-[#0A0A0E]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fade-in-up">
          {/* Header */}
          <div className="p-4 border-b border-white/10 bg-gradient-to-r from-blue-900/40 to-purple-900/40 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="font-semibold text-white">Gem AI Concierge</span>
            </div>
            <div className="flex items-center gap-2">
                <button 
                  onClick={onToggleLang}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition flex items-center gap-1 text-xs"
                  title="Switch Language"
                >
                  <Globe size={14} />
                  <span>{lang.toUpperCase()}</span>
                </button>
                <div className="h-4 w-px bg-white/20 mx-1"></div>
                <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white transition">
                  <X size={20} />
                </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div 
                  className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-white/10 text-gray-200 rounded-tl-none border border-white/5'
                  }`}
                >
                  <div dangerouslySetInnerHTML={renderMarkdown(msg.text)} className="prose prose-invert prose-sm" />
                </div>
                {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                        {msg.sources.map((src, idx) => (
                            <a key={idx} href={src} target="_blank" rel="noreferrer" className="text-xs flex items-center gap-1 text-blue-400 hover:text-blue-300 bg-blue-900/20 px-2 py-1 rounded-full border border-blue-800/50">
                                <ExternalLink size={10} />
                                <span>Source</span>
                            </a>
                        ))}
                    </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-start">
                <div className="bg-white/10 p-3 rounded-2xl rounded-tl-none border border-white/5">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-white/10 bg-[#050507]">
            <div className="flex gap-2 items-start">
              <div className="flex-1 flex flex-col gap-1">
                <input
                    type="text"
                    value={input}
                    maxLength={MAX_CHARS}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={t.chat.placeholder}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition placeholder:text-gray-500"
                />
                <div className={`text-[10px] text-right px-1 transition-colors ${input.length >= MAX_CHARS ? 'text-red-400 font-bold' : 'text-gray-600'}`}>
                    {input.length} / {MAX_CHARS}
                </div>
              </div>
              <button 
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition h-[38px] w-[38px] flex items-center justify-center shrink-0"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative w-14 h-14 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(0,102,255,0.5)] hover:shadow-[0_0_30px_rgba(138,43,226,0.6)] transition-all duration-300 transform hover:scale-110"
      >
        <MessageCircle className="text-white" size={28} />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[#050507]" />
      </button>
    </div>
  );
};

export default Chatbot;
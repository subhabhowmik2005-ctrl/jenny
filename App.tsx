import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, MicOff, Volume2, VolumeX, Sparkles, Brain, 
  Zap, Music, Settings, Bot, Square, Info
} from 'lucide-react';
import axios from 'axios';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const App = () => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  
  const suggestedPrompts = [
    { text: "Tell me a joke", icon: <Sparkles className="text-yellow-400" size={18} /> },
    { text: "How's the weather?", icon: <Zap className="text-blue-400" size={18} /> },
    { text: "Productivity tip", icon: <Brain className="text-purple-400" size={18} /> },
    { text: "Play a song idea", icon: <Music className="text-pink-400" size={18} /> }
  ];

  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        const current = event.resultIndex;
        const transcriptText = event.results[current][0].transcript;
        setTranscript(transcriptText);
        
        if (event.results[current].isFinal) {
          handleUserQuery(transcriptText);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
      setIsSupported(false);
    }

    synthesisRef.current = window.speechSynthesis;

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      if (synthesisRef.current) synthesisRef.current.cancel();
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      recognitionRef.current?.start();
      setIsListening(true);
      synthesisRef.current?.cancel();
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    synthesisRef.current?.cancel();
    setIsSpeaking(false);
  };

  const speak = (text: string) => {
    if (isMuted || !synthesisRef.current) return;
    
    synthesisRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    synthesisRef.current.speak(utterance);
  };

  const handleUserQuery = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setTranscript('');
    setIsThinking(true);

    try {
      const response = await axios.post('http://localhost:5000/api/chat', {
        messages: [...messages, userMsg]
      });

      const assistantMsg: Message = { 
        role: 'assistant', 
        content: response.data.message 
      };
      
      setMessages(prev => [...prev, assistantMsg]);
      setIsThinking(false);
      speak(assistantMsg.content);
    } catch (error) {
      console.error('Error fetching response:', error);
      setIsThinking(false);
      const errMsg = "I'm sorry, I'm having trouble connecting to my server.";
      speak(errMsg);
    }
  };

  const lastAssistantMessage = messages.filter(m => m.role === 'assistant').pop();

  return (
    <div className="h-screen w-full bg-[#0a0a0a] text-white font-sans overflow-hidden flex flex-col items-center justify-between relative">
      {/* Dynamic Background Animation */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.05, 0.1, 0.05]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-pink-500/10 rounded-full blur-[150px]" 
        />
        <motion.div
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.05, 0.1, 0.05]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[120px]" 
        />
      </div>

      {/* Header */}
      <header className="w-full p-6 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shadow-lg shadow-pink-500/20">
            <Bot size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-purple-600">
            Jenny AI
          </h1>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            {isMuted ? <VolumeX size={20} className="text-red-400" /> : <Volume2 size={20} className="text-white/60" />}
          </button>
          <button className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
            <Settings size={20} className="text-white/60" />
          </button>
        </div>
      </header>

      {/* Main Voice Orb Area */}
      <main className="flex-grow flex flex-col items-center justify-center relative z-10 w-full px-6">
        <div className="relative w-full max-w-lg flex flex-col items-center">
          
          {/* Central Orb */}
          <div className="relative w-64 h-64 flex items-center justify-center mb-12">
            <AnimatePresence>
              {(isListening || isSpeaking || isThinking) && (
                <>
                  {/* Wave Animations */}
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ 
                      scale: [1, 1.5, 1.2, 1.8, 1], 
                      opacity: [0.1, 0.3, 0.2, 0.4, 0.1],
                      rotate: 360
                    }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 border-[4px] border-pink-500/30 rounded-[40%] blur-[4px]"
                  />
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ 
                      scale: [1.2, 1.8, 1.4, 2.2, 1.2], 
                      opacity: [0.05, 0.2, 0.1, 0.3, 0.05],
                      rotate: -360
                    }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                    className="absolute inset-0 border-[2px] border-purple-500/20 rounded-[45%] blur-[8px]"
                  />
                </>
              )}
            </AnimatePresence>

            <button
              onClick={toggleListening}
              className={`relative z-20 w-48 h-48 rounded-full flex items-center justify-center transition-all duration-700 shadow-2xl overflow-hidden group ${
                isListening 
                  ? 'bg-gradient-to-br from-pink-500 to-purple-600 shadow-pink-500/50 scale-110' 
                  : isSpeaking || isThinking
                    ? 'bg-gradient-to-br from-purple-500 to-pink-600 shadow-purple-500/50 scale-100'
                    : 'bg-white/5 hover:bg-white/10 border border-white/10'
              }`}
            >
              {/* Orb Inner Glow */}
              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              {isListening ? (
                <div className="flex flex-col items-center gap-2">
                  <Mic size={56} className="text-white animate-pulse" />
                  <span className="text-[10px] font-bold tracking-[0.2em] text-white/80 uppercase">Listening</span>
                </div>
              ) : isSpeaking ? (
                <div className="flex flex-col items-center gap-2">
                  <Volume2 size={56} className="text-white animate-bounce" />
                  <span className="text-[10px] font-bold tracking-[0.2em] text-white/80 uppercase">Speaking</span>
                </div>
              ) : isThinking ? (
                <div className="flex gap-2">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
                      className="w-3 h-3 bg-white rounded-full"
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <MicOff size={56} className="text-white/40 group-hover:text-white/80 transition-colors" />
                  <span className="text-[10px] font-bold tracking-[0.2em] text-white/20 group-hover:text-white/40 uppercase transition-colors">Tap to Start</span>
                </div>
              )}
            </button>
          </div>

          {/* Transcript & Response Display */}
          <div className="w-full text-center space-y-8 min-h-[160px] flex flex-col items-center">
            <AnimatePresence mode="wait">
              {isListening ? (
                <motion.div
                  key="listening"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <p className="text-2xl font-medium text-pink-400 italic px-4">
                    {transcript || "Go ahead, I'm listening..."}
                  </p>
                  <div className="flex gap-1.5 justify-center">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ height: [12, 32, 12] }}
                        transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.05 }}
                        className="w-1.5 bg-gradient-to-t from-pink-500 to-purple-500 rounded-full"
                      />
                    ))}
                  </div>
                </motion.div>
              ) : isThinking ? (
                <motion.div
                  key="thinking"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-2"
                >
                  <p className="text-xl text-purple-400 font-medium tracking-wide">PROCESSING YOUR REQUEST</p>
                  <p className="text-white/40 text-sm italic">Jenny is thinking...</p>
                </motion.div>
              ) : isSpeaking ? (
                <motion.div
                  key="speaking"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6 max-w-md"
                >
                  <p className="text-lg text-white/90 leading-relaxed font-medium">
                    {lastAssistantMessage?.content}
                  </p>
                  <button
                    onClick={stopSpeaking}
                    className="inline-flex items-center gap-2 bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/30 px-6 py-2.5 rounded-full text-xs font-bold tracking-widest text-pink-400 transition-all"
                  >
                    <Square size={14} className="fill-current" />
                    STOP SPEAKING
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <h2 className="text-4xl font-black tracking-tighter">What's on your mind?</h2>
                    <p className="text-white/40 text-lg">Speak naturally to Jenny AI</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 w-full max-w-md">
                    {suggestedPrompts.map((prompt, idx) => (
                      <motion.button
                        key={prompt.text}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        onClick={() => handleUserQuery(prompt.text)}
                        className="p-4 bg-white/5 border border-white/10 rounded-2xl text-left hover:bg-white/10 hover:border-white/20 transition-all flex items-center gap-4 group"
                      >
                        <div className="p-2 bg-white/5 rounded-lg group-hover:bg-white/10 transition-colors">
                          {prompt.icon}
                        </div>
                        <span className="text-sm font-semibold text-white/70 group-hover:text-white transition-colors">{prompt.text}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer info */}
      <footer className="w-full p-8 flex flex-col items-center gap-4 z-20">
        <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-white/20 uppercase">
          <Info size={12} />
          <span>Jenny Voice Engine v2.0</span>
        </div>
        <div className="w-32 h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            animate={{ x: [-128, 128] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="w-full h-full bg-gradient-to-r from-transparent via-pink-500/50 to-transparent"
          />
        </div>
      </footer>

      {!isSupported && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[100] flex flex-col items-center justify-center p-8 text-center">
          <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6 border border-red-500/50">
            <MicOff size={40} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Speech Recognition Not Supported</h2>
          <p className="text-white/60 max-w-xs">
            Your browser doesn't support the Web Speech API. Please try using Google Chrome for the best experience.
          </p>
        </div>
      )}
    </div>
  );
};

export default App;

import React, { useState } from 'react';
import { Sparkles, MessageSquare, Coffee, Check, Send, RotateCcw, Award, Loader2, BookOpen } from 'lucide-react';
import { UserPreferences, Cafe } from '../types';

interface AIBaristaProps {
  cafes: Cafe[];
  onSelectCafe: (cafe: Cafe) => void;
}

export default function AIBarista({ cafes, onSelectCafe }: AIBaristaProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'match'>('chat');
  
  // Barista Chat State
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: "Welcome to CafeSpot! I'm your Cozy AI Barista. Tell me about your coffee mood today, or describe the perfect workspace environment you need, and I'll recommend the ideal retreat." }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Taste Matching Wizard State
  const [roast, setRoast] = useState<'light' | 'medium' | 'dark'>('medium');
  const [sweetness, setSweetness] = useState<'none' | 'light' | 'sweet'>('light');
  const [prep, setPrep] = useState<'espresso' | 'filter' | 'coldbrew'>('espresso');
  const [userNotes, setUserNotes] = useState('');
  const [matchResult, setMatchResult] = useState<{
    cafeId: string;
    drinkName: string;
    explanation: string;
    score: number;
    pairingIdea: string;
  } | null>(null);
  const [isMatchingLoading, setIsMatchingLoading] = useState(false);

  // Send message to Server-Side AI Barista Bar
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput;
    setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/gemini/barista', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMsg,
          history: messages.map(msg => ({ role: msg.sender === 'user' ? 'user' : 'model', parts: [{ text: msg.text }] })),
          cafesContext: cafes.map(c => ({
            id: c.id,
            name: c.name,
            tagline: c.tagline,
            type: c.type,
            wifiSpeed: c.wifiSpeed,
            overallWorkspaceScore: c.overallWorkspaceScore,
            specialties: c.specialties
          }))
        })
      });

      if (!response.ok) {
        throw new Error('Cozy barista endpoint returned error');
      }

      const data = await response.json();
      setMessages(prev => [...prev, { sender: 'ai', text: data.response }]);
    } catch (err) {
      console.error('Failed to talk to AI Barista:', err);
      setMessages(prev => [...prev, { 
        sender: 'ai', 
        text: "Pardon me, my espresso pump seems a bit tired. I encountered a small error connecting with the coffee cloud, but I am still here to chat! What can I brew for you?" 
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Submit taste matching wizard profile
  const handleMatchTaste = async () => {
    setIsMatchingLoading(true);
    setMatchResult(null);

    const preferences: UserPreferences = {
      roastPref: roast,
      sweetPref: sweetness,
      prepMethod: prep,
      tasteNotes: userNotes.split(',').map(n => n.trim()).filter(Boolean)
    };

    try {
      const response = await fetch('/api/gemini/taste', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferences,
          cafesContext: cafes.map(c => ({
            id: c.id,
            name: c.name,
            menu: c.menu.map(m => ({ name: m.name, description: m.description, notes: m.notes, price: m.price }))
          }))
        })
      });

      if (!response.ok) {
        throw new Error('Taste matching endpoint failed');
      }

      const data = await response.json();
      setMatchResult(data);
    } catch (err) {
      console.error('Failed to run taste match:', err);
      // Fallback matching if server is offline or fails
      const fallbackCafe = cafes[Math.floor(Math.random() * cafes.length)];
      const fallbackDrink = fallbackCafe.menu[0];
      setMatchResult({
        cafeId: fallbackCafe.id,
        drinkName: `${fallbackDrink.name} (Custom Match)`,
        explanation: `Based on your love for ${roast} roasts and ${prep} brews, we selected this elegant specialty. It features high notes of caramel and chocolate with perfect balance of body.`,
        score: 95,
        pairingIdea: 'A fresh flaky butter croissant and some focused deep coding'
      });
    } finally {
      setIsMatchingLoading(false);
    }
  };

  return (
    <div id="ai-barista-card" className="bg-neutral-900/60 backdrop-blur-md rounded-2xl border border-amber-950/20 shadow-xl overflow-hidden flex flex-col md:h-[500px] transition-all duration-300">
      
      {/* Header Tabs */}
      <div className="flex bg-neutral-950 border-b border-amber-950/20 p-1 flex-shrink-0">
        <button
          id="barista-chat-tab-btn"
          onClick={() => setActiveTab('chat')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-heading font-semibold tracking-wider uppercase rounded-xl transition-all ${
            activeTab === 'chat'
              ? 'bg-amber-955/40 text-amber-400 border border-amber-955/50 shadow-inner font-bold'
              : 'text-neutral-400 hover:text-amber-500'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Cozy AI Barista
        </button>
        <button
          id="taste-match-tab-btn"
          onClick={() => setActiveTab('match')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-heading font-semibold tracking-wider uppercase rounded-xl transition-all ${
            activeTab === 'match'
              ? 'bg-amber-955/40 text-amber-400 border border-amber-955/50 shadow-inner font-bold'
              : 'text-neutral-400 hover:text-amber-500'
          }`}
        >
          <Coffee className="w-4 h-4" />
          AI Taste Matcher
        </button>
      </div>

      {/* Main Content Areas */}
      <div className="flex-1 overflow-y-auto p-4 md:p-5 flex flex-col">
        {activeTab === 'chat' ? (
          /* Barista Chat Interface */
          <div className="flex flex-col flex-1 justify-between h-full">
            
            {/* Messages box */}
            <div className="flex-1 overflow-y-auto flex flex-col gap-4 mb-4 pr-1 min-h-[220px] max-h-[300px]">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3.5 text-xs font-sans shadow-md leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-amber-805 text-neutral-900 rounded-tr-none'
                        : 'bg-neutral-950/60 text-neutral-200 border border-amber-950/25 rounded-tl-none font-sans font-medium'
                    }`}
                  >
                    {msg.sender === 'ai' && (
                      <span className="inline-block text-[9px] font-mono bg-amber-950/50 text-amber-500 px-1.5 py-0.5 rounded mr-2 mb-1.5 uppercase tracking-wide">
                        Barista
                      </span>
                    )}
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-neutral-950/60 text-neutral-400 border border-amber-950/15 rounded-2xl rounded-tl-none p-3 text-xs flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                    <span>Brewing response...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="flex gap-2 items-center flex-shrink-0">
              <input
                id="barista-chat-input"
                type="text"
                placeholder="Ask about workspace setups, roasting profiles, or custom recipes..."
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                className="flex-1 bg-neutral-950 text-neutral-100 rounded-xl px-4 py-3 text-xs border border-neutral-800/60 focus:outline-none focus:border-amber-700/60 font-sans"
              />
              <button
                id="send-barista-chat-btn"
                type="submit"
                className="p-3 bg-amber-700 hover:bg-amber-600 text-neutral-900 rounded-xl transition-all hover:scale-105"
              >
                <Send className="w-4 h-4 fill-current" />
              </button>
            </form>

          </div>
        ) : (
          /* Coffee Taste Matching Wizard */
          <div className="flex flex-col flex-1">
            
            {!matchResult && !isMatchingLoading ? (
              <div className="flex flex-col gap-4 text-left">
                <div className="flex items-center gap-2 mb-1">
                  <span className="p-1 rounded-lg bg-amber-950/40 text-amber-500">
                    <BookOpen className="w-4 h-4" />
                  </span>
                  <p className="text-xs text-neutral-400 font-mono">
                    Dial in your coffee mood and let Gemini find your match
                  </p>
                </div>

                {/* Roast Level Choice */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
                    Roast Preference
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['light', 'medium', 'dark'].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setRoast(lvl as any)}
                        className={`py-2 text-xs rounded-lg border transition-all capitalize font-sans ${
                          roast === lvl
                            ? 'bg-amber-605/20 border-amber-500 text-amber-400 font-bold'
                            : 'bg-neutral-950/40 border-neutral-800 text-neutral-400 hover:text-amber-500'
                        }`}
                      >
                        {lvl} Roast
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sweetness Choice */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
                    Sweetness Profile
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['none', 'light', 'sweet'].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setSweetness(lvl as any)}
                        className={`py-2 text-xs rounded-lg border transition-all capitalize font-sans ${
                          sweetness === lvl
                            ? 'bg-amber-605/20 border-amber-500 text-amber-400 font-bold'
                            : 'bg-neutral-950/40 border-neutral-800 text-neutral-400 hover:text-amber-500'
                        }`}
                      >
                        {lvl === 'none' ? 'Pure Black' : lvl === 'light' ? 'Light Hint' : 'Cozy & Sweet'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Extraction Method choice */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
                    Extraction / Brewing
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['espresso', 'filter', 'coldbrew'].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setPrep(lvl as any)}
                        className={`py-2 text-xs rounded-lg border transition-all capitalize font-sans ${
                          prep === lvl
                            ? 'bg-amber-605/20 border-amber-500 text-amber-400 font-bold'
                            : 'bg-neutral-950/40 border-neutral-800 text-neutral-400 hover:text-amber-500'
                        }`}
                      >
                        {lvl === 'espresso' ? 'Espresso Shot' : lvl === 'filter' ? 'Hand Pour-Over' : 'Cold Brew'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Flavor Tag notes */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
                    Desired Tasting Notes
                  </label>
                  <input
                    id="tasting-notes-input"
                    type="text"
                    placeholder="e.g. Lavender, hazelnuts, organic vanilla, dark cacao"
                    value={userNotes}
                    onChange={e => setUserNotes(e.target.value)}
                    className="bg-neutral-950 text-neutral-100 rounded-lg px-3 py-2.5 text-xs border border-neutral-800 focus:outline-none focus:border-amber-700 font-sans"
                  />
                </div>

                <button
                  id="match-my-taste-btn"
                  onClick={handleMatchTaste}
                  className="w-full mt-2 py-3 bg-amber-700 hover:bg-amber-605 text-neutral-900 font-sans font-bold text-xs uppercase tracking-wider rounded-xl transition-all transform active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  Synthesize Taste Match
                </button>
              </div>
            ) : isMatchingLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
                <Loader2 className="w-10 h-10 text-amber-500 animate-spin mb-4" />
                <h4 className="font-heading font-semibold text-neutral-200 text-sm">
                  Brewing Taste Matrix...
                </h4>
                <p className="text-xs text-neutral-400 mt-1 font-mono">
                  Calibrating roasts vs local cafe handcraft menus
                </p>
              </div>
            ) : (
              /* Taste Certificate Result */
              <div className="flex flex-col gap-4 text-left">
                <div className="bg-amber-950/15 border border-amber-900/35 rounded-xl p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs text-amber-400 font-mono">
                      <Award className="w-4 h-4 text-amber-500" /> Matches Found
                    </span>
                    <span className="text-xs bg-amber-500 text-neutral-950 px-2 py-0.5 rounded font-mono font-bold">
                      {matchResult?.score}% Match
                    </span>
                  </div>

                  <div>
                    <h4 className="text-neutral-300 text-[10px] font-mono uppercase tracking-wider">
                      Your Matched Recipe
                    </h4>
                    <p className="text-amber-400 font-heading font-bold text-lg leading-snug mt-0.5">
                      {matchResult?.drinkName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-neutral-200 font-sans leading-relaxed italic">
                      "{matchResult?.explanation}"
                    </p>
                  </div>

                  <div className="border-t border-amber-950/30 pt-2 text-[11px] text-neutral-400 flex flex-col gap-1 font-mono">
                    <span className="text-[10px] text-neutral-500 uppercase">Barista Pairing Tip:</span>
                    <span>{matchResult?.pairingIdea}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    id="reset-matcher-btn"
                    onClick={() => setMatchResult(null)}
                    className="flex-1 py-2.5 bg-neutral-950 text-neutral-400 hover:text-amber-500 border border-neutral-800 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors font-sans"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Re-tune Profile
                  </button>
                  <button
                    id="find-match-cafe-btn"
                    onClick={() => {
                      if (matchResult?.cafeId) {
                        const matched = cafes.find(c => c.id === matchResult.cafeId);
                        if (matched) {
                          onSelectCafe(matched);
                          const element = document.getElementById('core-menu-section');
                          if (element) element.scrollIntoView({ behavior: 'smooth' });
                        }
                      }
                    }}
                    className="flex-1 py-2.5 bg-amber-700 hover:bg-amber-600 text-neutral-900 rounded-xl text-xs font-sans font-bold transition-transform hover:scale-102 flex items-center justify-center gap-1"
                  >
                    View matched cafe
                  </button>
                </div>
              </div>
            )}

          </div>
        )}
      </div>

    </div>
  );
}

import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useChatHistory } from "@/hooks/use-api";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Bot, User as UserIcon, Sparkles, Database, FileText } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function Chat() {
  const { data: history } = useChatHistory();
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I'm your Macro Intelligence Assistant. I have access to all your active data products and our global macroeconomic database. What would you like to analyze today?" }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);

    // Simulate AI response
    await new Promise(r => setTimeout(r, 1500));
    setIsTyping(false);
    setMessages(prev => [...prev, { 
      role: 'assistant', 
      content: `Based on the latest data from the G7 Inflation Core Matrix, we're seeing a disinflationary trend. Core CPI across the region has decelerated by an average of 0.4% MoM. \n\nHowever, the US Fiscal Dominance Tracker shows expanding debt issuance which might apply upward pressure on long end yields.` 
    }]);
  };

  return (
    <AppShell>
      <div className="h-[calc(100vh-8rem)] flex gap-6">
        {/* History Sidebar */}
        <div className="hidden lg:flex flex-col w-64 shrink-0 gap-4">
          <Button className="w-full justify-start rounded-xl" variant="outline">
            <Sparkles className="w-4 h-4 mr-2 text-indigo-500" /> New Analysis
          </Button>
          <div className="flex-1 overflow-y-auto space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider pl-2 mb-2">Recent</p>
            {history?.map(h => (
              <div key={h.id} className="p-3 rounded-xl hover:bg-white border border-transparent hover:border-slate-200 cursor-pointer transition-colors text-sm text-slate-700 truncate">
                {h.title}
              </div>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <Card className="flex-1 flex flex-col border-slate-200/60 shadow-md rounded-3xl overflow-hidden bg-white">
          <div className="h-14 border-b border-slate-100 flex items-center px-6 bg-slate-50/50">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-primary" />
              <span className="font-semibold text-slate-900 font-display">Macro AI</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-700 ml-2">GPT-4 Turbo</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-4 max-w-[85%] ${m.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === 'assistant' ? 'bg-primary text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {m.role === 'assistant' ? <Bot className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-primary text-white rounded-tr-sm' : 'bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-sm'}`}>
                  {m.content.split('\n').map((line, j) => (
                    <p key={j} className={j > 0 ? "mt-2" : ""}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-4 max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 rounded-tl-sm flex items-center gap-1">
                  <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{animationDelay: '0.2s'}} />
                  <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{animationDelay: '0.4s'}} />
                </div>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-slate-100 bg-white">
            <form onSubmit={handleSend} className="relative flex items-center">
              <Input 
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask about rate cuts, inflation, or query a specific data product..." 
                className="w-full h-14 pl-4 pr-12 rounded-2xl border-slate-200 bg-slate-50 focus-visible:ring-primary shadow-inner"
              />
              <Button type="submit" size="icon" disabled={!input.trim() || isTyping} className="absolute right-2 h-10 w-10 rounded-xl bg-primary hover:bg-indigo-700">
                <Send className="w-4 h-4" />
              </Button>
            </form>
            <div className="flex justify-center gap-4 mt-3 text-xs text-slate-400">
              <span className="flex items-center gap-1"><Database className="w-3 h-3"/> Queries live DB</span>
              <span className="flex items-center gap-1"><FileText className="w-3 h-3"/> Cites sources</span>
            </div>
          </div>
        </Card>

        {/* Context Panel - Right */}
        <div className="hidden xl:block w-80 shrink-0">
          <Card className="h-full border-slate-200/60 shadow-sm rounded-3xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-semibold font-display text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> Active Context
              </h3>
            </div>
            <div className="p-4 flex-1 overflow-auto">
              {messages.length > 1 ? (
                <div className="space-y-4">
                  <div className="p-3 border border-indigo-100 bg-indigo-50 rounded-xl">
                    <p className="text-xs font-bold text-indigo-700 uppercase mb-1">Source Cited</p>
                    <p className="text-sm font-medium text-slate-900">G7 Inflation Core Matrix</p>
                    <p className="text-xs text-slate-500 mt-1">Ref: prod_1 (FRED, ECB)</p>
                  </div>
                  <div className="p-3 border border-slate-200 rounded-xl">
                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Source Cited</p>
                    <p className="text-sm font-medium text-slate-900">US Fiscal Dominance Tracker</p>
                    <p className="text-xs text-slate-500 mt-1">Ref: prod_3 (US Treasury)</p>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-4">
                  <Database className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-sm">Sources and citations will appear here as the conversation develops.</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

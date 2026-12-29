"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Cpu, Loader2, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { askAssistant } from "@/ai/flows/assistant-flow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function ChatAssistant({ isChatOpen, setIsChatOpen }: { isChatOpen: boolean; setIsChatOpen: (open: boolean) => void }) {
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<{ role: 'user' | 'model', content: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const clearChat = () => {
    setMessages([]);
    setIsLoading(false);
  };

  const handleSendMessage = async (e?: React.FormEvent, customPrompt?: string) => {
    e?.preventDefault();
    const query = customPrompt || chatInput;
    if (!query.trim() || isLoading) return;

    setChatInput("");
    setMessages(prev => [...prev, { role: 'user', content: query }]);
    setIsLoading(true);

    try {
      const response = await askAssistant({ 
        message: query, 
        history: messages.slice(-6) 
      });
      
      const fullReply = response.reply;
      setIsLoading(false);

      // Fast, natural typewriter stream
      setMessages(prev => [...prev, { role: 'model', content: "" }]);
      
      let currentText = "";
      const words = fullReply.split(" ");
      
      for (let i = 0; i < words.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 15 + Math.random() * 20));
        currentText += (i === 0 ? "" : " ") + words[i];
        
        setMessages(prev => {
          const updated = [...prev];
          if (updated.length > 0) {
            updated[updated.length - 1] = { role: 'model', content: currentText };
          }
          return updated;
        });
      }
    } catch (error) {
      setIsLoading(false);
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I'm having trouble connecting right now. Feel free to contact Rajeel directly via WhatsApp or Call at 03300644215!" }]);
    }
  };

  return (
    <div className="fixed bottom-[5.25rem] right-4 z-[60] sm:right-6">
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 30, scale: 0.95, filter: "blur(10px)" }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="w-[calc(100vw-2rem)] max-w-[380px] h-[520px] max-h-[calc(100svh-7rem)] chat-panel rounded-3xl flex flex-col overflow-hidden"
          >
            <div className="p-3 sm:p-3.5 border-b border-foreground/10 flex justify-between items-center bg-primary/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-lg shrink-0">
                  <Cpu size={16} />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold leading-none">Rajeel AI</span>
                    <span className="text-[11px] bg-primary/20 text-primary border border-primary/30 px-1.5 py-0.5 rounded-full font-semibold">
                      Groq Fast
                    </span>
                  </div>
                  <span className="text-[11px] opacity-60 font-medium">Lightning Fast • Always Online</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={clearChat} 
                    title="Clear chat"
                    aria-label="Clear chat"
                    className="h-7 w-7 rounded-full hover:bg-foreground/10 opacity-70 hover:opacity-100"
                  >
                    <RotateCcw size={13} />
                  </Button>
                )}
                <Button variant="ghost" size="icon" onClick={() => setIsChatOpen(false)} aria-label="Close chat" className="h-7 w-7 rounded-full hover:bg-foreground/10">
                  <X size={15} />
                </Button>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5 text-sm">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center min-h-full text-center py-2 space-y-3 sm:space-y-4">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-bold">Hi there! Ask me anything about Rajeel.</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Powered by ultra-fast Groq AI inference</p>
                  </div>

                  <div className="w-full space-y-1.5 pt-1">
                    <p className="text-xs font-semibold text-muted-foreground text-left px-1">Suggested questions:</p>
                    {[
                      "What are Rajeel's top technical skills?",
                      "Tell me about his recent projects & live links",
                      "What is his current work experience?",
                      "How can I contact or hire Rajeel?"
                    ].map((prompt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSendMessage(undefined, prompt)}
                        className="w-full text-left p-2 sm:p-2.5 rounded-xl bg-background/60 hover:bg-primary/15 border border-foreground/10 hover:border-primary/30 transition-all text-[13px] leading-snug flex items-center justify-between group"
                      >
                        <span className="group-hover:text-primary transition-colors pr-2 line-clamp-1">{prompt}</span>
                        <ChevronRight size={12} className="opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-primary shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: msg.role === 'user' ? 15 : -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={i} 
                  className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}
                >
                  <div className={cn(
                    "max-w-[88%] sm:max-w-[85%] p-3 rounded-2xl shadow-sm leading-relaxed text-sm break-words", 
                    msg.role === 'user' 
                      ? "bg-primary text-primary-foreground rounded-tr-none" 
                      : "bg-muted/80 text-foreground border border-foreground/10 rounded-tl-none"
                  )}>
                    {msg.role === 'user' ? (
                      msg.content
                    ) : (
                      <ReactMarkdown
                        components={{
                          a: ({ node, ...props }) => (
                            <a
                              {...props}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary font-bold underline hover:text-primary/80 transition-colors"
                            />
                          ),
                          p: ({ node, ...props }) => <p {...props} className="mb-1.5 last:mb-0" />,
                          ul: ({ node, ...props }) => <ul {...props} className="list-disc pl-4 space-y-1 mb-1.5" />,
                          ol: ({ node, ...props }) => <ol {...props} className="list-decimal pl-4 space-y-1 mb-1.5" />,
                          li: ({ node, ...props }) => <li {...props} className="leading-snug" />,
                          strong: ({ node, ...props }) => <strong {...props} className="font-bold text-foreground" />,
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    )}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted p-2.5 sm:p-3 rounded-2xl rounded-tl-none border border-foreground/10 flex items-center gap-2">
                    <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin opacity-60 text-primary shrink-0" />
                    <span className="text-xs text-muted-foreground animate-pulse">Thinking fast with Groq...</span>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSendMessage} className="p-2.5 sm:p-3 border-t border-foreground/10 bg-background/50 flex gap-2 shrink-0">
              <Input 
                placeholder="Ask anything about Rajeel..." 
                value={chatInput} 
                onChange={(e) => setChatInput(e.target.value)} 
                className="h-10 rounded-xl text-sm bg-muted/50 border-foreground/10 focus-visible:ring-primary/30" 
              />
              <Button type="submit" size="icon" disabled={isLoading || !chatInput.trim()} aria-label="Send message" className="h-10 w-10 rounded-xl shadow-lg shrink-0">
                <Send size={15} />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

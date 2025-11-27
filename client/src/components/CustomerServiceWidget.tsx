import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Send, X, Headphones, MessageSquare } from "lucide-react";
import { MOCK_USER } from "@/lib/mockData";
import { AnimatePresence, motion } from "framer-motion";

interface Message {
  id: number;
  text: string;
  sender: "user" | "agent";
  timestamp: string;
}

export function CustomerServiceWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "您好！欢迎咨询云享积分客服。请问有什么可以帮您？",
      sender: "agent",
      timestamp: "10:00 AM"
    }
  ]);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newUserMsg: Message = {
      id: Date.now(),
      text: inputText,
      sender: "user",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputText("");

    // Mock reply
    setTimeout(() => {
      const replyMsg: Message = {
        id: Date.now() + 1,
        text: "感谢您的留言。客服人员会尽快审核您的问题并回复。",
        sender: "agent",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, replyMsg]);
    }, 1000);
  };

  return (
    <div className="fixed right-6 top-1/2 -translate-y-1/2 z-50 flex items-center">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: 20 }}
            transition={{ duration: 0.2 }}
            className="absolute right-16 w-[350px] h-[500px] shadow-2xl rounded-2xl overflow-hidden origin-right"
          >
            <Card className="w-full h-full flex flex-col border-0">
              {/* Header */}
              <div className="bg-primary p-4 flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-full">
                    <Headphones className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold">在线客服</h3>
                    <div className="flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
                      </span>
                      <span className="text-xs text-white/80">通常几分钟内回复</span>
                    </div>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-white hover:bg-white/20 rounded-full h-8 w-8"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex items-end gap-2 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <Avatar className="h-6 w-6 border border-slate-200 hidden sm:block">
                        {msg.sender === 'user' ? (
                          <>
                            <AvatarImage src={MOCK_USER.avatar} />
                            <AvatarFallback>ME</AvatarFallback>
                          </>
                        ) : (
                          <AvatarFallback className="bg-primary text-white text-xs">CS</AvatarFallback>
                        )}
                      </Avatar>
                      <div className={`p-3 rounded-2xl text-sm shadow-sm ${
                        msg.sender === 'user' 
                          ? 'bg-primary text-white rounded-br-none' 
                          : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                      }`}>
                        <p>{msg.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-3 bg-white border-t">
                <form onSubmit={handleSend} className="flex gap-2">
                  <Input 
                    placeholder="发消息..." 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="h-10 bg-slate-50 border-slate-200 focus-visible:ring-primary text-sm"
                  />
                  <Button type="submit" size="icon" className="h-10 w-10 rounded-lg shrink-0">
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger Button */}
      <Button
        size="lg"
        className={`h-14 w-14 rounded-full shadow-xl transition-all duration-300 ${isOpen ? 'bg-slate-200 hover:bg-slate-300 text-slate-600 rotate-90 scale-0 opacity-0' : 'bg-primary hover:bg-primary/90 scale-100 opacity-100'}`}
        onClick={() => setIsOpen(true)}
      >
        <MessageSquare className="h-6 w-6" />
      </Button>
      
      {/* Close Button (when open, replaces the trigger visually or just handle close in the modal) 
          Actually, let's keep the trigger button visible but change its icon or hide it?
          Common pattern: Trigger button stays, maybe transforms. 
          Let's just hide the main trigger when open, because the window has a close button. 
          Or better, keep a small toggle.
      */}
    </div>
  );
}

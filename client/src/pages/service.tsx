import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, User, Headphones } from "lucide-react";
import { MOCK_USER } from "@/lib/mockData";

interface Message {
  id: number;
  text: string;
  sender: "user" | "agent";
  timestamp: string;
}

export default function Service() {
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
    scrollToBottom();
  }, [messages]);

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
    <div className="min-h-screen bg-slate-50 pt-24 pb-12 flex flex-col">
      <div className="container mx-auto px-4 flex-1 flex flex-col max-w-4xl">
        
        <div className="bg-white rounded-t-2xl p-6 border-b flex items-center gap-4 shadow-sm">
          <div className="bg-primary/10 p-3 rounded-full">
            <Headphones className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="font-bold text-xl text-slate-900">在线客服</h1>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-sm text-slate-500">在线</span>
            </div>
          </div>
        </div>

        <Card className="flex-1 rounded-t-none rounded-b-2xl border-t-0 shadow-lg flex flex-col overflow-hidden h-[600px]">
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex items-end gap-2 max-w-[80%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <Avatar className="h-8 w-8 border border-slate-200">
                    {msg.sender === 'user' ? (
                      <>
                        <AvatarImage src={MOCK_USER.avatar} />
                        <AvatarFallback>ME</AvatarFallback>
                      </>
                    ) : (
                      <AvatarFallback className="bg-primary text-white">CS</AvatarFallback>
                    )}
                  </Avatar>
                  <div className={`p-4 rounded-2xl shadow-sm ${
                    msg.sender === 'user' 
                      ? 'bg-primary text-white rounded-br-none' 
                      : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                  }`}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                    <span className={`text-[10px] mt-1 block ${msg.sender === 'user' ? 'text-primary-foreground/70' : 'text-slate-400'}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-white border-t">
            <form onSubmit={handleSend} className="flex gap-3">
              <Input 
                placeholder="请输入您的消息..." 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="h-12 bg-slate-50 border-slate-200 focus-visible:ring-primary"
              />
              <Button type="submit" size="icon" className="h-12 w-12 rounded-xl shadow-lg shadow-primary/20 transition-transform hover:scale-105 active:scale-95">
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </Card>

      </div>
    </div>
  );
}

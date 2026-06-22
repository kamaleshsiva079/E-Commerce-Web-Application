import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, User, ChevronDown } from "lucide-react";
import { ChatMessage } from "../types";

export const SupportChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "wel-1",
      role: "model",
      text: "Hi there! I'm Corey, your AI Customer Support specialist. 🛍️ I can help you search our live inventory, compare product specs, find special recommendations, or explain order handling. What can I do for you today?",
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Suggested prompt chips for speedy testing
  const SUGGESTED_PROMPTS = [
    "Recommend a speaker or headphones",
    "What are your apparel items?",
    "Tell me about the smart ambient LED table lamp",
    "Where is my package and how are orders shipped?"
  ];

  // Auto scroll to bottom
  const scrollToBottom = () => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 100);
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const messageText = textToSend || input.trim();
    if (!messageText) return;

    if (!textToSend) setInput("");

    const userMessage: ChatMessage = {
      id: "msg-" + Math.random().toString(36).substr(2, 9),
      role: "user",
      text: messageText,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsTyping(true);

    try {
      const resp = await fetch("/api/support/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages })
      });
      const data = await resp.json();

      setMessages((prev) => [
        ...prev,
        {
          id: "msg-" + Math.random().toString(36).substr(2, 9),
          role: "model",
          text: data.text || "I apologize, I hit a snag compiling my response. Let me try that again. How else can I assist?",
          timestamp: new Date().toISOString()
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: "msg-err",
          role: "model",
          text: "Oh dear! I had trouble reaching my neural cortex. Corey is currently resting, please check your server logs or configure a GEMINI_API_KEY in your Secrets.",
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div id="ai-chat-support-wrapper" className="fixed bottom-6 right-6 z-50 font-sans">
      
      {/* Floating Action Badge Button */}
      {!isOpen && (
        <button
          id="chat-toggle-btn"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-tr from-blue-600 to-indigo-600 hover:brightness-110 text-white p-3.5 sm:px-5.5 sm:py-3.5 rounded-full shadow-[0_8px_24px_rgba(37,99,235,0.35)] transition-all scale-100 hover:scale-103 active:scale-95 cursor-pointer ring-4 ring-white"
        >
          <MessageSquare className="h-5 w-5" />
          <span className="text-sm font-semibold hidden sm:inline">Ask Corey AI</span>
          <span className="absolute top-0 right-0 h-3 w-3 bg-blue-500 rounded-full border-2 border-white animate-ping"></span>
        </button>
      )}

      {/* Expanded Chat Box UI */}
      {isOpen && (
        <div 
          id="chat-box" 
          className="w-[calc(110vw-2rem)] sm:w-[380px] h-[550px] bg-white rounded-2xl shadow-[0_16px_48px_rgba(15,23,42,0.12)] border border-slate-100/80 flex flex-col overflow-hidden max-w-sm"
        >
          {/* Header */}
          <div id="chat-header" className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <div className="h-8.5 w-8.5 bg-slate-800 rounded-lg flex items-center justify-center text-blue-400">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <div>
                <h4 className="font-display font-bold text-sm tracking-tight flex items-center gap-1.5 text-white">
                  Corey <span className="text-[10px] bg-blue-600 px-1.5 py-0.5 rounded-full text-white font-semibold">Live AI</span>
                </h4>
                <p className="text-[10px] text-slate-400 font-medium">Auto-inventory Expert</p>
              </div>
            </div>
            <button
              id="close-chat-btn"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages View Area */}
          <div id="chat-messages" className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/70 scrollbar-thin">
            {messages.map((message) => {
              const isAI = message.role === "model";
              return (
                <div
                  key={message.id}
                  className={`flex gap-2.5 max-w-[85%] ${isAI ? "mr-auto" : "ml-auto flex-row-reverse"}`}
                >
                  {/* Icon Avatar */}
                  <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${isAI ? "bg-blue-50 text-blue-600 border border-blue-100/50" : "bg-slate-900 text-white"}`}>
                    {isAI ? <Sparkles className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
                  </div>

                  {/* Bubble content */}
                  <div>
                    <div
                      className={`p-3 rounded-2xl font-sans text-xs leading-relaxed ${
                        isAI
                          ? "bg-white text-slate-800 rounded-tl-none border border-slate-100 shadow-[0_2px_8px_rgba(15,23,42,0.03)]"
                          : "bg-blue-600 text-white rounded-tr-none shadow-[0_2px_8px_rgba(37,99,235,0.12)] font-medium"
                      }`}
                    >
                      {message.text}
                    </div>
                    <span className="text-[9px] text-slate-400 mt-1 block px-1">
                      {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex gap-2.5 mr-auto max-w-[85%]">
                <div className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 animate-pulse">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div className="bg-white border border-slate-100 shadow-[0_2px_8px_rgba(15,23,42,0.03)] p-3.5 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}

            {/* Quick Prompt suggestions if list is clean */}
            {messages.length < 4 && !isTyping && (
              <div id="prompt-chips" className="space-y-2 pt-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Quick Questions</p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleSendMessage(prompt)}
                      className="text-[11px] font-medium text-slate-600 bg-white hover:bg-blue-50 hover:text-blue-600 border border-slate-200/80 hover:border-blue-200 py-1.5 px-3 rounded-xl text-left transition-all shadow-2xs select-none cursor-pointer hover:shadow-xs"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Form input */}
          <form
            id="chat-send-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 border-t border-slate-100 flex gap-2 items-center bg-white"
          >
            <input
              type="text"
              placeholder="Ask Corey about inventory, orders..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:ring-2 focus:ring-blue-100 focus:outline-none focus:border-blue-500 bg-slate-50 text-slate-700"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                input.trim() 
                  ? "bg-blue-600 text-white hover:bg-blue-700 shadow-sm" 
                  : "bg-slate-100 text-slate-300 cursor-not-allowed"
              }`}
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

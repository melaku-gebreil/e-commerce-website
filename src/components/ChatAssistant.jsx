import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, Key, ShoppingBag, ArrowRight } from "lucide-react";

const CHAT_SUGGESTIONS = [
  "Recommend a premium tech gift",
  "What organic wellness products do you have?",
  "Suggest a cozy, comfortable apparel item",
  "Which desk lamp has dynamic light temperatures?"
];

export default function ChatAssistant({ onViewProductDetails }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "model",
      content: "Hello! I am your personal **Studio Shopping Consultant**.\n\nI can help you explore our hand-selected catalog, recommend premium designs, or explain product specifications. Try asking me for gift suggestions or product features!"
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [keyError, setKeyError] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  const handleSendMessage = async (userText) => {
    if (!userText.trim()) return;

    setKeyError(false);
    const userMsg = {
      id: `msg_${Date.now()}`,
      role: "user",
      content: userText
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      // Build full chat context to send to the backend
      const updatedHistory = [...messages, userMsg];

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedHistory })
      });

      if (!res.ok) {
        const errorData = await res.json();
        if (errorData.isKeyMissing) {
          setKeyError(true);
          throw new Error("GEMINI_API_KEY is not defined.");
        }
        throw new Error(errorData.message || "Something went wrong.");
      }

      const data = await res.json();

      const assistantMsg = {
        id: `msg_${Date.now() + 1}`,
        role: "model",
        content: data.content,
        recommendedProducts: data.recommendedProducts
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      
      let errorResponse = "I apologize, but I encountered an error communicating with the server. Please try again.";
      if (keyError || err.message?.includes("GEMINI_API_KEY")) {
        errorResponse = "**Gemini API Key Missing**\n\nThe AI Shopping Consultant requires a `GEMINI_API_KEY` to operate.\n\nTo configure your secret:\n1. Click **Settings > Secrets** in the upper-right corner of the AI Studio workspace.\n2. Add a secret named `GEMINI_API_KEY` containing your Google AI Studio API Key.\n3. The applet will load it instantly!";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          role: "model",
          content: errorResponse
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Convert simple markdown (**bold** and \n linebreaks) to HTML-friendly formatting
  const renderMessageContent = (text) => {
    // Escape simple characters
    let formatted = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Replace bold weights
    formatted = formatted.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

    // Replace item lists
    formatted = formatted.replace(/^- (.*)$/gm, "<li class='ml-4 list-disc'>$1</li>");

    // Replace linebreaks
    formatted = formatted.replace(/\n/g, "<br />");

    return <div dangerouslySetInnerHTML={{ __html: formatted }} className="text-xs sm:text-sm leading-relaxed space-y-1" />;
  };

  return (
    <div className="fixed bottom-6 right-6 z-40" id="chat-assistant-container">
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-950 text-white shadow-2xl hover:bg-gray-900 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
        id="btn-chat-toggle"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </button>

      {/* Expandable Chat Window */}
      {isOpen && (
        <div className="absolute bottom-18 right-0 w-[92vw] sm:w-[400px] h-[550px] bg-white rounded-2xl border border-gray-150 shadow-2xl flex flex-col overflow-hidden animate-fade-in z-50">
          
          {/* Header */}
          <div className="bg-gray-950 text-white p-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center">
                <Sparkles className="h-4.5 w-4.5 text-amber-300 animate-pulse" />
              </div>
              <div>
                <h3 className="font-serif text-sm font-semibold tracking-wide">Studio Consultant</h3>
                <p className="text-[10px] text-gray-400">Powered by Gemini AI</p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="text-gray-400 hover:text-white p-1 hover:bg-white/10 rounded-lg transition-all"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-2">
                <div className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 shadow-xs ${
                      msg.role === "user"
                        ? "bg-gray-950 text-white rounded-br-none"
                        : "bg-white text-gray-800 rounded-bl-none border border-gray-100"
                    }`}
                  >
                    {renderMessageContent(msg.content)}
                  </div>
                </div>

                {/* Render embedded product recommendations if they are present in the bubble */}
                {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                  <div className="flex flex-col gap-2 pl-2 border-l-2 border-gray-200 mt-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Recommended Products</p>
                    <div className="grid grid-cols-1 gap-2">
                      {msg.recommendedProducts.map((prod) => (
                        <div 
                          key={prod.id}
                          onClick={() => onViewProductDetails(prod)}
                          className="flex items-center space-x-3 bg-white p-2 rounded-xl border border-gray-100 hover:border-gray-300 shadow-xs cursor-pointer hover:shadow-sm transition-all"
                        >
                          <img 
                            src={prod.image} 
                            alt={prod.name} 
                            referrerPolicy="no-referrer"
                            className="h-10 w-10 rounded-lg object-cover bg-gray-50 border border-gray-100" 
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-gray-900 truncate font-serif">{prod.name}</p>
                            <p className="text-[10px] text-gray-500 font-bold">${prod.price.toFixed(2)}</p>
                          </div>
                          <ArrowRight className="h-3 w-3 text-gray-400" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 rounded-2xl p-3 rounded-bl-none shadow-xs flex items-center space-x-1">
                  <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-500 [animation-delay:-0.3s]" />
                  <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-500 [animation-delay:-0.15s]" />
                  <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-500" />
                </div>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* Prompt Suggestions (only if there is no pending typing) */}
          {messages.length === 1 && !isLoading && (
            <div className="p-3 bg-white border-t border-gray-100 space-y-1.5">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide px-1">Common Queries</p>
              <div className="flex flex-wrap gap-1">
                {CHAT_SUGGESTIONS.map((sug, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(sug)}
                    className="text-[11px] font-medium text-gray-600 border border-gray-150 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 hover:text-gray-900 text-left truncate max-w-full"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Form Input */}
          <div className="p-3 border-t border-gray-100 bg-white">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Ask our boutique expert..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage(input)}
                className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-gray-900 focus:bg-white transition-all"
              />
              <button
                onClick={() => handleSendMessage(input)}
                disabled={isLoading || !input.trim()}
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all ${
                  !input.trim() || isLoading
                    ? "bg-gray-100 text-gray-400"
                    : "bg-gray-950 text-white hover:bg-gray-900 active:scale-95 shadow-md"
                }`}
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

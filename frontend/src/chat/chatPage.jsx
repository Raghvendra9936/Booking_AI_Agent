import { useState, useRef, useEffect } from "react";
import { useUser, UserButton } from "@clerk/clerk-react";
const Backend = import.meta.env.VITE_BACKEND_URL;

export default function App() {
  const { user } = useUser();
  const [input, setInput] = useState("");
  const [hide , setHidden] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const query = async () => {
    if (!input.trim()) return;
    setHidden(true);
    const userMessage = input;
    setInput("");

    // Add user message
    setMessages((prev) => [
      ...prev,
      { type: "user", content: userMessage },
    ]);

    setLoading(true);

    try {
      const res = await fetch(`${Backend}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ message: userMessage, email: user?.primaryEmailAddress.emailAddress }),
      });

      if (!res.ok) {
        throw new Error("API Error");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let text = "";
      let isFirstChunk = true;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          text += chunk;

          if (isFirstChunk) {
            isFirstChunk = false;
            setLoading(false);
            setMessages((prev) => [
              ...prev,
              { type: "assistant", content: text.replace(/\*\*/g, "") },
            ]);
          } else {
            setMessages((prev) => {
              const newMessages = [...prev];
              newMessages[newMessages.length - 1] = {
                ...newMessages[newMessages.length - 1],
                content: text.replace(/\*\*/g, ""),
              };
              return newMessages;
            });
          }
        }
      }

      if (isFirstChunk && done) {
        setLoading(false);
        setMessages((prev) => [
          ...prev,
          { type: "assistant", content: text.replace(/\*\*/g, "") },
        ]);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { type: "error", content: "Failed to get response" },
      ]);
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      query();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex flex-col">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between px-6 z-10 shadow-sm">
        <h1 className="font-bold text-xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          StayAI
        </h1>
        <UserButton afterSignOutUrl="/" />
      </div>

      {/* Chat */}
      <div className="flex-1 overflow-y-auto p-6 pt-20 pb-28">

        <div className={`flex ${hide ? "hidden" : ""} flex-col justify-center items-center h-[75vh] w-full max-w-3xl mx-auto text-center px-4 transition-all duration-700 animate-in fade-in zoom-in-95`}>
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-8 shadow-2xl shadow-indigo-200/50 relative hover:scale-105 transition-transform duration-300">
            <div className="absolute inset-0 bg-white/20 rounded-3xl blur-[2px]" />
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className="z-10 relative drop-shadow-md"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" fill="white" /></svg>
          </div>
          
          <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 mb-6 drop-shadow-sm">
            Welcome to <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">StayAI</span>
          </h1>
          
          <p className="text-lg text-gray-500 mb-10 max-w-xl leading-relaxed">
            Your personal intelligent concierge. Check, create, update, or cancel bookings instantly using natural language.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
            <button 
              onClick={() => setInput("Check booking for booking id bk-101")}
              className="flex flex-col text-left p-5 rounded-3xl border border-indigo-100/60 bg-white/60 backdrop-blur-xl hover:bg-white hover:border-indigo-300 shadow-sm hover:shadow-xl hover:shadow-indigo-100/50 hover:scale-[1.02] transition-all duration-300 group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-100 transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" fill="currentColor"/></svg>
                </div>
                <span className="font-semibold text-gray-800 group-hover:text-indigo-700 transition-colors">Find a Reservation</span>
              </div>
              <span className="text-sm text-gray-500 group-hover:text-gray-700 pl-1 leading-relaxed">"Check booking for booking id BK-101" &rarr;</span>
            </button>
            <button 
              onClick={() => setInput("Book a deluxe room for 2 nights from Dec 24th")}
              className="flex flex-col text-left p-5 rounded-3xl border border-purple-100/60 bg-white/60 backdrop-blur-xl hover:bg-white hover:border-purple-300 shadow-sm hover:shadow-xl hover:shadow-purple-100/50 hover:scale-[1.02] transition-all duration-300 group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl group-hover:bg-purple-100 transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" fill="currentColor"/></svg>
                </div>
                <span className="font-semibold text-gray-800 group-hover:text-purple-700 transition-colors">Create a Booking</span>
              </div>
              <span className="text-sm text-gray-500 group-hover:text-gray-700 pl-1 leading-relaxed">"Book a deluxe room from Dec 24th" &rarr;</span>
            </button>
          </div>
        </div>
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map((msg, i) => ( 
            <div
              key={i}
              className={`flex ${
                msg.type === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`px-5 py-3 rounded-2xl max-w-lg whitespace-pre-wrap shadow-sm transition-all duration-200 ${
                  msg.type === "user"
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-indigo-200"
                    : msg.type === "error"
                    ? "bg-red-50 text-red-600 border border-red-200"
                    : "bg-white/90 backdrop-blur-sm border border-gray-100 text-gray-800 shadow-gray-200"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {/* Loading */}
          {loading && (
            <div className="flex items-center gap-2 text-gray-500">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
              </div>
              <span className="text-sm font-medium">Thinking...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t border-gray-200/50 z-10 shadow-lg">
        <div className="max-w-2xl mx-auto flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-gray-50/80 border border-gray-200 rounded-xl px-4 py-3 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200"
            placeholder="Type your message..."
          />
          <button
            onClick={query}
            disabled={loading}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-medium shadow-md shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-lg hover:scale-105 active:scale-95"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
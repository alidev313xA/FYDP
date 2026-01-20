import { useState, useEffect, useRef } from "react";

export default function ChatPage() {
  const [courseId, setCourseId] = useState("");
  const [isCourseSet, setIsCourseSet] = useState(false);

  const [messages, setMessages] = useState([
    { role: "bot", text: "Hello 👋 I am your course assistant." },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", text: input };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5001/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId, 
          question: userMessage.text,
        }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        { role: "bot", text: data.answer || "Something went wrong." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "⚠️ Server error. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };


  if (!isCourseSet) {
      return (
        <div className="h-screen w-full flex items-center justify-center bg-[#0f172a] text-gray-100">
          <div className="bg-[#020617] p-6 rounded-lg w-[90%] max-w-sm space-y-4">
            <h2 className="text-lg font-semibold text-center">
              Enter Course ID
            </h2>

            <input
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              placeholder="e.g. NIS_CT-486"
              className="w-full px-3 py-2 rounded bg-[#0f172a] border border-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <button
              disabled={!courseId.trim()}
              onClick={() => setIsCourseSet(true)}
              className="w-full py-2 rounded bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
            >
              Start Chat
            </button>
          </div>
        </div>
      );
    }

  return (
    <div className="h-screen w-full bg-[#0f172a] flex flex-col text-gray-100">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/10 bg-[#020617]">
        <h2 className="text-sm font-semibold text-center">
          Course Assistant · {courseId}
        </h2>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-xl px-4 py-2 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-slate-700 text-gray-100"
                  : "bg-slate-800 text-gray-200"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-white/10 bg-[#020617] px-4 py-3">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Ask a question..."
            className="flex-1 rounded-lg bg-slate-800 px-4 py-2 text-sm text-gray-100 placeholder-gray-400 outline-none focus:ring-1 focus:ring-slate-500"
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            className="rounded-lg bg-slate-600 px-4 py-2 text-sm font-medium hover:bg-slate-500 disabled:opacity-50"
          >
            {loading ? "Thinking..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

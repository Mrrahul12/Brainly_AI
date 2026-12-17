import { useState, useRef,useEffect } from "react";
function ChatWindow() {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
    const inputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages]);
    
    useEffect(() => {
        inputRef.current?.focus();
        
    }, []);


    function handleSend() {
        if (message.trim() === "") {
            return;
        }

        setMessages([
            ...messages,
            { role: "user", text: message },
            {
            role: "assistant",
            text: "This is a demo AI response. Real AI responses will be connected later."
            }
        ]);

        setMessage("");
    }


    return (
        <div className="flex-1 flex flex-col bg-slate-900 text-white">

        {/* Chat header */}
        <div className="border-b border-slate-700 p-4">
            <h1 className="text-lg font-semibold">New Chat</h1>
        </div>

        
        {/* Chat messages area */}
        <div className="flex-1 overflow-y-auto p-4">

        {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
            <div className="text-center">
                <h2 className="text-3xl font-bold mb-3">
                Welcome to Brainly AI
                </h2>

                <p className="text-slate-400">
                Ask questions about your saved knowledge.
                </p>
            </div>
            </div>
        ) : (
            
            <div className="max-w-3xl mx-auto space-y-4">
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`flex ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                        }`}
                    >
                        <div
                        className={`rounded-2xl px-4 py-3 max-w-[80%] w-fit break-words whitespace-pre-wrap ${
                            msg.role === "user" ? "bg-blue-500" : "bg-slate-800"
                        }`}
                        >
                        {msg.text}
                        </div>
                    </div>
                    ))}
                <div ref={messagesEndRef}></div>
            </div>

        )}

        </div>


        {/* Message input - outside the messages area */}
        <div className="p-4 border-t border-slate-700">
            <div className="flex items-center gap-3 max-w-3xl mx-auto">
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask Brainly AI anything..."
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl p-4 outline-none focus:border-blue-500"
                    onKeyDown={(e) => {
                    if (e.key === "Enter") {
                        handleSend();
                    }
                    }}
                    ref={inputRef}
                    />
                <button
                onClick={handleSend}
                disabled={message.trim() === ""}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-xl px-5 py-4"
                >
                Send
                </button>
            </div>
        </div>

        </div>
    );
}

export default ChatWindow;


import { useState } from "react";
import ChatSidebar from "../components/ChatSidebar";
import ChatWindow from "../components/ChatWindow";

function AIChat() {
  const [chatKey, setChatKey] = useState(0);

  function handleNewChat() {
    setChatKey(chatKey + 1);
  }

  return (
    <div className="flex h-screen bg-slate-900">
      <ChatSidebar onNewChat={handleNewChat} />
      <ChatWindow key={chatKey} />
    </div>
  );
}

export default AIChat;

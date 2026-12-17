interface ChatSidebarProps {
  onNewChat: () => void;
}
function ChatSidebar({ onNewChat }: ChatSidebarProps) {
  return (
    <div className="h-screen w-64 bg-slate-950 text-white p-4">

      {/* App name */}
      <h1 className="text-2xl font-bold mb-8">
        Brainly AI
      </h1>

      <button
            onClick={onNewChat}
            className="w-full border border-slate-700 rounded-lg p-3 text-left hover:bg-slate-800"
            >
            + New Chat
      </button>

      {/* Chat history */}
      <div className="mt-8">
        <h2 className="text-sm text-slate-400 mb-4">
          Recent Chats
        </h2>

        <div className="space-y-3">
          <p className="text-sm text-slate-300 cursor-pointer hover:text-white rounded-lg p-2 hover:bg-slate-800">
            React Hooks
          </p>

          <p className="text-sm text-slate-300 cursor-pointer hover:text-white">
            H-1B Visa Discussion
          </p>

          <p className="text-sm text-slate-300 cursor-pointer hover:text-white">
            JavaScript Promises
          </p>
        </div>
      </div>

    </div>
  );
}

export default ChatSidebar;

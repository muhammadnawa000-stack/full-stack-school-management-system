"use client";
import { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, Loader2, Search, Users } from "lucide-react";

interface User { id: number; name: string; role: string; email: string; }
interface ChatMsg { id: number; sender_id: number; receiver_id: number; message: string; read: boolean; created_at: string; sender_name: string; sender_role: string; receiver_name: string; receiver_role: string; }

export default function ChatPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchContact, setSearchContact] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth").then(r => r.json()),
      fetch("/api/data/users").then(r => r.json()),
    ]).then(([auth, u]) => {
      setCurrentUserId(auth.user?.id);
      setUsers(u.filter((usr: User) => usr.id !== auth.user?.id));
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (currentUserId) {
      fetch(`/api/data/chat?userId=${currentUserId}`).then(r => r.json()).then(setMessages);
    }
  }, [currentUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selectedUser]);

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedUser || !currentUserId) return;
    setSending(true);
    const res = await fetch("/api/data/chat", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senderId: currentUserId, receiverId: selectedUser.id, message: newMessage }),
    });
    const msg = await res.json();
    setMessages([...messages, { ...msg, sender_name: "You", receiver_name: selectedUser.name, sender_role: "", receiver_role: selectedUser.role }]);
    setNewMessage("");
    setSending(false);
  };

  const getConversation = () => {
    if (!selectedUser) return [];
    return messages.filter(m =>
      (m.sender_id === currentUserId && m.receiver_id === selectedUser.id) ||
      (m.sender_id === selectedUser.id && m.receiver_id === currentUserId)
    ).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  };

  const getLastMessage = (userId: number) => {
    const userMsgs = messages.filter(m => m.sender_id === userId || m.receiver_id === userId);
    return userMsgs[userMsgs.length - 1];
  };

  const getUnreadCount = (userId: number) =>
    messages.filter(m => m.sender_id === userId && m.receiver_id === currentUserId && !m.read).length;

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(searchContact.toLowerCase()));
  const conversation = getConversation();

  const roleColors: Record<string, string> = {
    owner: "bg-purple-100 text-purple-700", admin: "bg-blue-100 text-blue-700",
    teacher: "bg-emerald-100 text-emerald-700", parent: "bg-amber-100 text-amber-700",
    staff: "bg-gray-100 text-gray-600", student: "bg-cyan-100 text-cyan-700",
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Messages</h1>
      <p className="text-gray-500 text-sm mb-6">Parent-Teacher communication portal</p>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden flex" style={{ height: "calc(100vh - 220px)" }}>
        {/* Contact List */}
        <div className="w-80 border-r border-gray-100 flex flex-col flex-shrink-0">
          <div className="p-3 border-b">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Search contacts..." value={searchContact} onChange={e => setSearchContact(e.target.value)}
                className="w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredUsers.map(u => {
              const lastMsg = getLastMessage(u.id);
              const unread = getUnreadCount(u.id);
              return (
                <button key={u.id} onClick={() => setSelectedUser(u)}
                  className={`w-full text-left p-3 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b border-gray-50 ${selectedUser?.id === u.id ? "bg-indigo-50" : ""}`}>
                  <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {u.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900 truncate">{u.name}</p>
                      {unread > 0 && <span className="w-5 h-5 bg-indigo-600 text-white rounded-full text-xs flex items-center justify-center">{unread}</span>}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`px-1.5 py-0 rounded text-[10px] font-medium ${roleColors[u.role] || "bg-gray-100"}`}>{u.role}</span>
                      {lastMsg && <p className="text-xs text-gray-400 truncate">{lastMsg.message.slice(0, 30)}</p>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedUser ? (
            <>
              <div className="p-4 border-b flex items-center gap-3">
                <div className="w-9 h-9 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold">
                  {selectedUser.name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{selectedUser.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{selectedUser.role}</p>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {conversation.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <MessageCircle size={40} className="mx-auto mb-3 opacity-50" />
                    <p className="text-sm">Start a conversation</p>
                  </div>
                ) : conversation.map(msg => (
                  <div key={msg.id} className={`flex ${msg.sender_id === currentUserId ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${
                      msg.sender_id === currentUserId
                        ? "bg-indigo-600 text-white rounded-br-md"
                        : "bg-gray-100 text-gray-900 rounded-bl-md"
                    }`}>
                      <p>{msg.message}</p>
                      <p className={`text-[10px] mt-1 ${msg.sender_id === currentUserId ? "text-indigo-200" : "text-gray-400"}`}>
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <input value={newMessage} onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  <button onClick={handleSend} disabled={sending || !newMessage.trim()}
                    className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                    {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <Users size={48} className="mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium text-gray-600">Select a contact</h3>
                <p className="text-sm">Choose someone to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

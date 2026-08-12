"use client";
import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Users, GraduationCap, Wallet, ClipboardCheck, FileText,
  BookOpen, MessageCircle, BarChart3, Shield, Bot, Menu, X, LogOut,
  ChevronDown, Bell, Search, UserCircle, Building2, BadgeDollarSign, Loader2
} from "lucide-react";

interface User { id: number; email: string; name: string; role: string; }
const UserContext = createContext<User | null>(null);
export const useUser = () => useContext(UserContext);

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["owner", "admin", "teacher", "parent"] },
  { href: "/dashboard/students", label: "Students & Families", icon: GraduationCap, roles: ["owner", "admin", "teacher"] },
  { href: "/dashboard/staff", label: "Staff Management", icon: Users, roles: ["owner", "admin"] },
  { href: "/dashboard/fees", label: "Fee Management", icon: Wallet, roles: ["owner", "admin", "parent"] },
  { href: "/dashboard/attendance", label: "Attendance", icon: ClipboardCheck, roles: ["owner", "admin", "teacher"] },
  { href: "/dashboard/exams", label: "Exams & Results", icon: FileText, roles: ["owner", "admin", "teacher", "parent"] },
  { href: "/dashboard/diary", label: "Digital Diary", icon: BookOpen, roles: ["owner", "admin", "teacher", "parent"] },
  { href: "/dashboard/chat", label: "Messages", icon: MessageCircle, roles: ["owner", "admin", "teacher", "parent"] },
  { href: "/dashboard/finance", label: "Finance & P&L", icon: BarChart3, roles: ["owner", "admin"] },
  { href: "/dashboard/logs", label: "Activity Logs", icon: Shield, roles: ["owner", "admin"] },
  { href: "/dashboard/ai", label: "AI Assistant", icon: Bot, roles: ["owner", "admin"] },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/auth").then(r => r.json()).then(d => {
      if (!d.user) router.push("/");
      else setUser(d.user);
      setLoading(false);
    }).catch(() => { router.push("/"); setLoading(false); });
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/");
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Loader2 size={40} className="animate-spin text-indigo-600 mx-auto mb-3" />
        <p className="text-gray-500">Loading...</p>
      </div>
    </div>
  );

  if (!user) return null;

  const filteredNav = navItems.filter(item => item.roles.includes(user.role));
  const roleColors: Record<string, string> = {
    owner: "bg-purple-100 text-purple-700", admin: "bg-blue-100 text-blue-700",
    teacher: "bg-emerald-100 text-emerald-700", parent: "bg-amber-100 text-amber-700",
  };

  return (
    <UserContext.Provider value={user}>
      <div className="min-h-screen flex bg-gray-50">
        {/* Mobile overlay */}
        {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

        {/* Sidebar */}
        <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-indigo-950 via-indigo-900 to-indigo-950 text-white transform transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} flex flex-col`}>
          <div className="flex items-center gap-3 p-5 border-b border-indigo-800/50">
            <div className="p-2 bg-indigo-700/50 rounded-xl">
              <Building2 size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="font-bold text-lg leading-tight">EduManager</h1>
              <p className="text-indigo-300 text-xs">School Management</p>
            </div>
            <button className="lg:hidden text-indigo-300 hover:text-white" onClick={() => setSidebarOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
            {filteredNav.map(item => {
              const active = pathname === item.href;
              return (
                <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active ? "bg-indigo-700/60 text-white shadow-lg shadow-indigo-900/30" : "text-indigo-200 hover:bg-indigo-800/40 hover:text-white"
                  }`}
                >
                  <item.icon size={18} className={active ? "text-cyan-400" : ""} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-indigo-800/50">
            <div className="flex items-center gap-3 px-2 py-2">
              <div className="w-9 h-9 bg-indigo-700 rounded-full flex items-center justify-center text-sm font-bold">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-xs text-indigo-300 capitalize">{user.role}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 flex items-center gap-4 sticky top-0 z-30">
            <button className="lg:hidden text-gray-500 hover:text-gray-700" onClick={() => setSidebarOpen(true)}>
              <Menu size={22} />
            </button>

            <div className="flex-1 max-w-md hidden sm:block">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Search students, staff, fees..."
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none" />
              </div>
            </div>

            <div className="flex-1 sm:hidden" />

            <div className="flex items-center gap-2">
              <button className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg">
                <Bell size={18} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </button>

              <div className="relative">
                <button onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold">
                    {user.name.charAt(0)}
                  </div>
                  <span className="hidden md:block text-sm font-medium">{user.name}</span>
                  <span className={`hidden md:inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[user.role] || "bg-gray-100"}`}>
                    {user.role}
                  </span>
                  <ChevronDown size={14} className="text-gray-400 hidden md:block" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 animate-fade-in">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <UserCircle size={16} /> Profile Settings
                    </button>
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 p-4 lg:p-6 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </UserContext.Provider>
  );
}

"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Eye, EyeOff, Loader2, Shield, Users, BookOpen, Wallet } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("owner@school.com");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [seeding, setSeeding] = useState(false);
  const [seeded, setSeeded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth").then(r => r.json()).then(d => {
      if (d.user) router.push("/dashboard");
    });
  }, [router]);

  const seedData = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      if (res.ok) setSeeded(true);
    } catch { /* ignore */ }
    setSeeding(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push("/dashboard");
      } else {
        setError(data.error || "Login failed");
      }
    } catch {
      setError("Network error");
    }
    setLoading(false);
  };

  const demoAccounts = [
    { role: "Owner", email: "owner@school.com", icon: Shield },
    { role: "Admin", email: "admin@school.com", icon: Users },
    { role: "Teacher", email: "math@school.com", icon: BookOpen },
    { role: "Parent", email: "parent1@email.com", icon: Wallet },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 text-white flex-col justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-cyan-400 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-lg">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <GraduationCap size={36} />
            </div>
            <div>
              <h1 className="text-3xl font-bold">EduManager Pro</h1>
              <p className="text-indigo-200 text-sm">School Management System</p>
            </div>
          </div>
          <h2 className="text-4xl font-bold mb-6 leading-tight">
            Complete School<br />Management Solution
          </h2>
          <p className="text-indigo-200 text-lg mb-8">
            Manage students, fees, attendance, exams, staff, and more — all in one powerful platform designed for modern schools.
          </p>
          <div className="grid grid-cols-2 gap-4">
            {[
              "Student & Family Management",
              "Fee Tracking & Receipts",
              "Attendance Management",
              "Exams & Academics",
              "Staff & Salary Management",
              "Financial Reports & P&L",
              "Digital Diary & WhatsApp",
              "Parent-Teacher Chat",
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm text-indigo-100">
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full flex-shrink-0" />
                {feature}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="p-2.5 bg-indigo-600 rounded-xl text-white">
              <GraduationCap size={28} />
            </div>
            <h1 className="text-2xl font-bold text-indigo-900">EduManager Pro</h1>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h2>
            <p className="text-gray-500 mb-6">Sign in to your account</p>

            {!seeded && (
              <button
                onClick={seedData}
                disabled={seeding}
                className="w-full mb-4 py-2.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:from-emerald-600 hover:to-teal-700 transition-all flex items-center justify-center gap-2 text-sm"
              >
                {seeding ? <><Loader2 size={16} className="animate-spin" /> Seeding Demo Data...</> : "🌱 Initialize Demo Data (First Time)"}
              </button>
            )}
            {seeded && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm text-center">
                ✅ Demo data loaded! You can now sign in.
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-gray-50"
                  placeholder="Enter your email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all bg-gray-50 pr-10"
                    placeholder="Enter your password"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              {error && <p className="text-red-500 text-sm bg-red-50 p-2.5 rounded-lg">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl font-medium hover:from-indigo-700 hover:to-indigo-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200"
              >
                {loading ? <><Loader2 size={16} className="animate-spin" /> Signing in...</> : "Sign In"}
              </button>
            </form>
          </div>

          <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm font-medium text-gray-700 mb-3">Quick Login (Demo Accounts)</p>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map(acc => (
                <button key={acc.email} onClick={() => { setEmail(acc.email); setPassword("password123"); }}
                  className="flex items-center gap-2 p-2.5 rounded-lg border border-gray-100 hover:bg-indigo-50 hover:border-indigo-200 transition-all text-left"
                >
                  <acc.icon size={16} className="text-indigo-500" />
                  <div>
                    <p className="text-xs font-medium text-gray-900">{acc.role}</p>
                    <p className="text-[10px] text-gray-400 truncate">{acc.email}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";
import { useState, useEffect } from "react";
import {
  Users, GraduationCap, Wallet, TrendingUp, TrendingDown, Clock,
  CheckCircle, AlertTriangle, DollarSign, Loader2, ArrowUpRight, ArrowDownRight, Activity
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, CartesianGrid } from "recharts";

interface Stats {
  students: number; staff: number; families: number;
  paidFees: string; pendingFees: string; overdueFees: string;
  totalIncome: string; totalExpense: string;
  presentToday: number; totalToday: number;
  recentLogs: Array<{ id: number; user_name: string; action: string; details: string; created_at: string }>;
  monthlyRevenue: Array<{ month: string; type: string; total: string }>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/data/dashboard-stats").then(r => r.json()).then(d => { setStats(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={32} className="animate-spin text-indigo-600" />
    </div>
  );

  if (!stats) return <div className="text-center py-20 text-gray-500">Failed to load dashboard</div>;

  const profit = Number(stats.totalIncome) - Number(stats.totalExpense);
  const attendanceRate = stats.totalToday > 0 ? Math.round((stats.presentToday / stats.totalToday) * 100) : 0;

  const statCards = [
    { label: "Total Students", value: stats.students, icon: GraduationCap, color: "from-blue-500 to-blue-600", trend: "+12%", up: true },
    { label: "Staff Members", value: stats.staff, icon: Users, color: "from-emerald-500 to-emerald-600", trend: "+2", up: true },
    { label: "Fee Collected", value: `₹${(Number(stats.paidFees) / 1000).toFixed(0)}K`, icon: Wallet, color: "from-purple-500 to-purple-600", trend: "+8%", up: true },
    { label: "Pending Fees", value: `₹${(Number(stats.pendingFees) / 1000).toFixed(0)}K`, icon: Clock, color: "from-amber-500 to-amber-600", trend: "Action needed", up: false },
    { label: "Overdue Fees", value: `₹${(Number(stats.overdueFees) / 1000).toFixed(0)}K`, icon: AlertTriangle, color: "from-red-500 to-red-600", trend: "Follow up", up: false },
    { label: "Today's Attendance", value: `${attendanceRate}%`, icon: CheckCircle, color: "from-cyan-500 to-cyan-600", trend: `${stats.presentToday}/${stats.totalToday}`, up: attendanceRate > 80 },
  ];

  const chartData: { month: string; income: number; expense: number }[] = [];
  const monthMap: Record<string, { income: number; expense: number }> = {};
  (stats.monthlyRevenue || []).forEach((r: { month: string; type: string; total: string }) => {
    if (!monthMap[r.month]) monthMap[r.month] = { income: 0, expense: 0 };
    if (r.type === "income") monthMap[r.month].income = Number(r.total);
    else monthMap[r.month].expense = Number(r.total);
  });
  Object.entries(monthMap).forEach(([month, data]) => {
    chartData.push({ month, ...data });
  });

  const pieData = [
    { name: "Collected", value: Number(stats.paidFees), color: "#10b981" },
    { name: "Pending", value: Number(stats.pendingFees), color: "#f59e0b" },
    { name: "Overdue", value: Number(stats.overdueFees), color: "#ef4444" },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back! Here&apos;s your school overview.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 bg-white px-3 py-1.5 rounded-lg border">
          <Activity size={14} className="text-green-500" />
          Live
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg bg-gradient-to-r ${card.color} text-white`}>
                <card.icon size={18} />
              </div>
              <span className={`flex items-center gap-0.5 text-xs font-medium ${card.up ? "text-green-600" : "text-amber-600"}`}>
                {card.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {card.trend}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Revenue & Fee Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Revenue vs Expenses</h3>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-indigo-500" />Income</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-400" />Expense</span>
            </div>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}K`} />
                <Tooltip formatter={(v) => `₹${Number(v).toLocaleString()}`} />
                <Bar dataKey="income" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" fill="#f87171" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">No chart data available</div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Fee Collection Status</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v) => `₹${Number(v).toLocaleString()}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-gray-400">No fee data</div>
          )}
          <div className="mt-4 pt-4 border-t flex items-center justify-between">
            <span className="text-sm text-gray-500">Net Profit/Loss</span>
            <span className={`text-lg font-bold ${profit >= 0 ? "text-green-600" : "text-red-600"}`}>
              {profit >= 0 ? <TrendingUp size={16} className="inline mr-1" /> : <TrendingDown size={16} className="inline mr-1" />}
              ₹{Math.abs(profit).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Financial Summary & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Financial Summary</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <TrendingUp size={20} className="text-green-600" />
                <div><p className="text-sm font-medium text-gray-900">Total Income</p><p className="text-xs text-gray-500">All sources</p></div>
              </div>
              <p className="text-lg font-bold text-green-600">₹{Number(stats.totalIncome).toLocaleString()}</p>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex items-center gap-3">
                <TrendingDown size={20} className="text-red-600" />
                <div><p className="text-sm font-medium text-gray-900">Total Expenses</p><p className="text-xs text-gray-500">All categories</p></div>
              </div>
              <p className="text-lg font-bold text-red-600">₹{Number(stats.totalExpense).toLocaleString()}</p>
            </div>
            <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
              <div className="flex items-center gap-3">
                <DollarSign size={20} className="text-indigo-600" />
                <div><p className="text-sm font-medium text-gray-900">Net Position</p><p className="text-xs text-gray-500">Profit/Loss</p></div>
              </div>
              <p className={`text-lg font-bold ${profit >= 0 ? "text-green-600" : "text-red-600"}`}>₹{Math.abs(profit).toLocaleString()}</p>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Users size={20} className="text-gray-600" />
                <div><p className="text-sm font-medium text-gray-900">Families</p><p className="text-xs text-gray-500">Registered families</p></div>
              </div>
              <p className="text-lg font-bold text-gray-900">{stats.families}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Activity</h3>
          {stats.recentLogs.length > 0 ? (
            <div className="space-y-3">
              {stats.recentLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className={`mt-0.5 p-1.5 rounded-full ${
                    log.action === "create" ? "bg-green-100 text-green-600" :
                    log.action === "update" ? "bg-blue-100 text-blue-600" :
                    log.action === "login" ? "bg-purple-100 text-purple-600" :
                    "bg-gray-100 text-gray-600"
                  }`}>
                    <Activity size={12} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{log.details || log.action}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {log.user_name} · {new Date(log.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <Activity size={40} className="mx-auto mb-3 opacity-50" />
              <p>No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

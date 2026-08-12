"use client";
import { useState, useEffect } from "react";
import { BarChart3, Loader2, TrendingUp, TrendingDown, DollarSign, Plus, X, PieChart as PieIcon } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, CartesianGrid, LineChart, Line, Area, AreaChart } from "recharts";

interface Transaction { id: number; type: string; category: string; amount: string; description: string; date: string; }
interface MonthlyData { month: string; type: string; total: string; }
interface CategoryData { category: string; type: string; total: string; }

export default function FinancePage() {
  const [data, setData] = useState<{ monthly: MonthlyData[]; byCategory: CategoryData[]; transactions: Transaction[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: "income", category: "", amount: "", description: "", date: new Date().toISOString().split("T")[0] });
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"overview" | "ledger">("overview");

  useEffect(() => {
    fetch("/api/data/finance-summary").then(r => r.json()).then(d => { setData(d); setLoading(false); });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/data/transactions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const fresh = await fetch("/api/data/finance-summary").then(r => r.json());
    setData(fresh);
    setShowForm(false);
    setForm({ type: "income", category: "", amount: "", description: "", date: new Date().toISOString().split("T")[0] });
    setSaving(false);
  };

  if (loading || !data) return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>;

  const totalIncome = data.transactions.filter(t => t.type === "income").reduce((a, t) => a + Number(t.amount), 0);
  const totalExpense = data.transactions.filter(t => t.type === "expense").reduce((a, t) => a + Number(t.amount), 0);
  const netProfit = totalIncome - totalExpense;

  // Chart data
  const monthChart: { month: string; income: number; expense: number; profit: number }[] = [];
  const monthMap: Record<string, { income: number; expense: number }> = {};
  data.monthly.forEach(r => {
    if (!monthMap[r.month]) monthMap[r.month] = { income: 0, expense: 0 };
    if (r.type === "income") monthMap[r.month].income = Number(r.total);
    else monthMap[r.month].expense = Number(r.total);
  });
  Object.entries(monthMap).sort().forEach(([month, d]) => {
    monthChart.push({ month, income: d.income, expense: d.expense, profit: d.income - d.expense });
  });

  const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#f97316"];
  const incomeCategories = data.byCategory.filter(c => c.type === "income").map((c, i) => ({ name: c.category, value: Number(c.total), color: COLORS[i % COLORS.length] }));
  const expenseCategories = data.byCategory.filter(c => c.type === "expense").map((c, i) => ({ name: c.category, value: Number(c.total), color: COLORS[i % COLORS.length] }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Finance & Profit/Loss</h1>
          <p className="text-gray-500 text-sm mt-1">Financial reports, charts & ledger</p></div>
        <div className="flex items-center gap-2">
          <div className="flex bg-white border border-gray-200 rounded-xl p-1">
            <button onClick={() => setTab("overview")} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${tab === "overview" ? "bg-indigo-600 text-white" : "text-gray-600"}`}>Overview</button>
            <button onClick={() => setTab("ledger")} className={`px-3 py-1.5 rounded-lg text-sm font-medium ${tab === "ledger" ? "bg-indigo-600 text-white" : "text-gray-600"}`}>Ledger</button>
          </div>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200">
            <Plus size={16} /> Add Entry
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-5 text-white">
          <div className="flex items-center gap-2 text-green-100 mb-2"><TrendingUp size={18} /> Total Income</div>
          <p className="text-3xl font-bold">₹{totalIncome.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-r from-red-500 to-rose-600 rounded-xl p-5 text-white">
          <div className="flex items-center gap-2 text-red-100 mb-2"><TrendingDown size={18} /> Total Expenses</div>
          <p className="text-3xl font-bold">₹{totalExpense.toLocaleString()}</p>
        </div>
        <div className={`bg-gradient-to-r ${netProfit >= 0 ? "from-indigo-500 to-purple-600" : "from-orange-500 to-red-600"} rounded-xl p-5 text-white`}>
          <div className="flex items-center gap-2 text-indigo-100 mb-2"><DollarSign size={18} /> Net {netProfit >= 0 ? "Profit" : "Loss"}</div>
          <p className="text-3xl font-bold">₹{Math.abs(netProfit).toLocaleString()}</p>
        </div>
      </div>

      {tab === "overview" ? (
        <>
          {/* Revenue Chart */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Monthly Revenue & Expenses</h3>
            {monthChart.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}K`} />
                  <Tooltip formatter={(v) => `₹${Number(v).toLocaleString()}`} />
                  <Area type="monotone" dataKey="income" stroke="#10b981" fill="#d1fae5" strokeWidth={2} />
                  <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="#fee2e2" strokeWidth={2} />
                  <Line type="monotone" dataKey="profit" stroke="#6366f1" strokeWidth={2} strokeDasharray="5 5" />
                </AreaChart>
              </ResponsiveContainer>
            ) : <div className="h-64 flex items-center justify-center text-gray-400">No data</div>}
          </div>

          {/* Category Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Income by Category</h3>
              {incomeCategories.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={incomeCategories} cx="50%" cy="50%" innerRadius={45} outerRadius={80} paddingAngle={3} dataKey="value">
                      {incomeCategories.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => `₹${Number(v).toLocaleString()}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div className="h-60 flex items-center justify-center text-gray-400">No income data</div>}
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Expenses by Category</h3>
              {expenseCategories.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={expenseCategories} cx="50%" cy="50%" innerRadius={45} outerRadius={80} paddingAngle={3} dataKey="value">
                      {expenseCategories.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => `₹${Number(v).toLocaleString()}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div className="h-60 flex items-center justify-center text-gray-400">No expense data</div>}
            </div>
          </div>
        </>
      ) : (
        /* Ledger View */
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Description</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.transactions.map(t => (
                <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-4 py-3 text-gray-600">{new Date(t.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 bg-gray-100 rounded text-xs font-medium">{t.category}</span></td>
                  <td className="px-4 py-3 text-gray-900">{t.description}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t.type === "income" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{t.type}</span>
                  </td>
                  <td className={`px-4 py-3 text-right font-medium ${t.type === "income" ? "text-green-600" : "text-red-600"}`}>
                    {t.type === "income" ? "+" : "-"}₹{Number(t.amount).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Transaction Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-fade-in">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold">Add Transaction</h3>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex gap-2">
                {["income", "expense"].map(t => (
                  <button key={t} onClick={() => setForm({ ...form, type: t })}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all ${form.type === t ? (t === "income" ? "bg-green-50 border-green-300 text-green-700" : "bg-red-50 border-red-300 text-red-700") : "border-gray-200 text-gray-500"}`}>
                    {t === "income" ? "Income" : "Expense"}
                  </button>
                ))}
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                  <option value="">Select</option>
                  {form.type === "income" ? ["Tuition Fees", "Admission Fees", "Transport Fees", "Events", "Donations", "Other Income"].map(c => <option key={c}>{c}</option>)
                    : ["Salaries", "Utilities", "Maintenance", "Supplies", "Transport", "Events", "Other Expense"].map(c => <option key={c}>{c}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50 rounded-b-2xl">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-xl">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.category || !form.amount}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                {saving ? <Loader2 size={14} className="animate-spin" /> : null} Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";
import { useState, useEffect } from "react";
import { Wallet, Search, CheckCircle, Clock, AlertTriangle, Receipt, Loader2, CreditCard, ArrowRight, Download, Filter } from "lucide-react";

interface Fee {
  id: number; student_id: number; type: string; amount: string; discount: string;
  net_amount: string; due_date: string; paid_date: string | null; status: string;
  receipt_no: string | null; month: string; student_name: string; class_name: string; section: string;
}

export default function FeesPage() {
  const [fees, setFees] = useState<Fee[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [paying, setPaying] = useState<number | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<Fee | null>(null);

  useEffect(() => {
    fetch("/api/data/fees").then(r => r.json()).then(d => { setFees(d); setLoading(false); });
  }, []);

  const handlePayFee = async (feeId: number) => {
    setPaying(feeId);
    await fetch("/api/data/pay-fee", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ feeId }) });
    setFees(fees.map(f => f.id === feeId ? { ...f, status: "paid", paid_date: new Date().toISOString().split("T")[0], receipt_no: `RCP-${Date.now()}` } : f));
    setPaying(null);
  };

  const filtered = fees.filter(f => {
    const matchFilter = filter === "all" || f.status === filter;
    const matchSearch = f.student_name?.toLowerCase().includes(search.toLowerCase()) || f.month?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const stats = {
    total: fees.reduce((a, f) => a + Number(f.net_amount), 0),
    paid: fees.filter(f => f.status === "paid").reduce((a, f) => a + Number(f.net_amount), 0),
    pending: fees.filter(f => f.status === "pending").reduce((a, f) => a + Number(f.net_amount), 0),
    overdue: fees.filter(f => f.status === "overdue").reduce((a, f) => a + Number(f.net_amount), 0),
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fee Management</h1>
          <p className="text-gray-500 text-sm mt-1">Track, collect, and manage student fees</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Fees", value: stats.total, icon: Wallet, color: "bg-indigo-500", bg: "bg-indigo-50" },
          { label: "Collected", value: stats.paid, icon: CheckCircle, color: "bg-green-500", bg: "bg-green-50" },
          { label: "Pending", value: stats.pending, icon: Clock, color: "bg-amber-500", bg: "bg-amber-50" },
          { label: "Overdue", value: stats.overdue, icon: AlertTriangle, color: "bg-red-500", bg: "bg-red-50" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 ${s.color} text-white rounded-lg`}><s.icon size={18} /></div>
              <div>
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className="text-xl font-bold text-gray-900">₹{s.value.toLocaleString()}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search by student name or month..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1">
          {[
            { key: "all", label: "All" },
            { key: "paid", label: "Paid" },
            { key: "pending", label: "Pending" },
            { key: "overdue", label: "Overdue" },
          ].map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === f.key ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Fee List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <Wallet size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900">No fees found</h3>
          <p className="text-gray-500 text-sm mt-1">Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Student</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Month</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Amount</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Discount</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Net</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Due Date</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 50).map(f => (
                  <tr key={f.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{f.student_name}</p>
                      <p className="text-xs text-gray-500">{f.class_name} {f.section}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{f.month}</td>
                    <td className="px-4 py-3 text-gray-600">{f.type}</td>
                    <td className="px-4 py-3 text-right text-gray-600">₹{Number(f.amount).toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">{Number(f.discount) > 0 ? <span className="text-green-600">-₹{Number(f.discount).toLocaleString()}</span> : <span className="text-gray-400">—</span>}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">₹{Number(f.net_amount).toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-600">{new Date(f.due_date).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        f.status === "paid" ? "bg-green-50 text-green-700" :
                        f.status === "pending" ? "bg-amber-50 text-amber-700" :
                        "bg-red-50 text-red-700"
                      }`}>{f.status}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {f.status === "paid" ? (
                        <button onClick={() => setSelectedReceipt(f)}
                          className="flex items-center gap-1 ml-auto text-xs text-indigo-600 hover:text-indigo-700 font-medium">
                          <Receipt size={12} /> Receipt
                        </button>
                      ) : (
                        <button onClick={() => handlePayFee(f.id)} disabled={paying === f.id}
                          className="flex items-center gap-1 ml-auto px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 disabled:opacity-50">
                          {paying === f.id ? <Loader2 size={12} className="animate-spin" /> : <CreditCard size={12} />}
                          Pay Now
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length > 50 && (
            <div className="px-4 py-3 bg-gray-50 text-center text-sm text-gray-500">
              Showing 50 of {filtered.length} records
            </div>
          )}
        </div>
      )}

      {/* Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedReceipt(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="p-6 text-center border-b">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle size={24} className="text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Payment Receipt</h3>
              <p className="text-sm text-gray-500">{selectedReceipt.receipt_no}</p>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex justify-between text-sm"><span className="text-gray-500">Student</span><span className="font-medium">{selectedReceipt.student_name}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Class</span><span className="font-medium">{selectedReceipt.class_name} {selectedReceipt.section}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Month</span><span className="font-medium">{selectedReceipt.month}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Fee Type</span><span className="font-medium">{selectedReceipt.type}</span></div>
              <hr />
              <div className="flex justify-between text-sm"><span className="text-gray-500">Amount</span><span>₹{Number(selectedReceipt.amount).toLocaleString()}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Discount</span><span className="text-green-600">-₹{Number(selectedReceipt.discount).toLocaleString()}</span></div>
              <div className="flex justify-between font-semibold text-base border-t pt-3"><span>Total Paid</span><span className="text-green-600">₹{Number(selectedReceipt.net_amount).toLocaleString()}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Paid On</span><span>{selectedReceipt.paid_date ? new Date(selectedReceipt.paid_date).toLocaleDateString() : "N/A"}</span></div>
            </div>
            <div className="p-6 border-t bg-gray-50 rounded-b-2xl flex gap-3">
              <button onClick={() => setSelectedReceipt(null)} className="flex-1 px-4 py-2 text-sm text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">Close</button>
              <button className="flex-1 px-4 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 flex items-center justify-center gap-2">
                <Download size={14} /> Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

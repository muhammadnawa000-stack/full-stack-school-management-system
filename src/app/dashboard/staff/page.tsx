"use client";
import { useState, useEffect } from "react";
import { Users, Plus, Search, Edit2, Trash2, X, Loader2, Briefcase, DollarSign, CreditCard } from "lucide-react";

interface StaffMember {
  id: number; user_id: number; name: string; role: string; subject: string;
  qualification: string; salary: string; joining_date: string; phone: string;
  email: string; loan_balance: string; status: string; user_email: string;
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [form, setForm] = useState({ name: "", role: "", subject: "", salary: "", phone: "", email: "", qualification: "", loanBalance: "0" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/data/staff").then(r => r.json()).then(d => { setStaff(d); setLoading(false); });
  }, []);

  const filtered = staff.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.role.toLowerCase().includes(search.toLowerCase()) ||
    s.subject?.toLowerCase().includes(search.toLowerCase())
  );

  const totalSalary = staff.reduce((a, s) => a + Number(s.salary), 0);
  const totalLoans = staff.reduce((a, s) => a + Number(s.loan_balance || 0), 0);

  const handleSave = async () => {
    setSaving(true);
    const method = editing ? "PUT" : "POST";
    const body = editing ? { ...form, id: editing.id } : form;
    await fetch("/api/data/staff", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const fresh = await fetch("/api/data/staff").then(r => r.json());
    setStaff(fresh);
    setShowForm(false); setEditing(null);
    setForm({ name: "", role: "", subject: "", salary: "", phone: "", email: "", qualification: "", loanBalance: "0" });
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this staff member?")) return;
    await fetch(`/api/data/staff?id=${id}`, { method: "DELETE" });
    setStaff(staff.filter(s => s.id !== id));
  };

  const openEdit = (s: StaffMember) => {
    setEditing(s);
    setForm({ name: s.name, role: s.role, subject: s.subject || "", salary: s.salary, phone: s.phone || "", email: s.email || "", qualification: s.qualification || "", loanBalance: s.loan_balance || "0" });
    setShowForm(true);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage teachers, staff, salaries & loans</p>
        </div>
        <button onClick={() => { setEditing(null); setForm({ name: "", role: "", subject: "", salary: "", phone: "", email: "", qualification: "", loanBalance: "0" }); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200">
          <Plus size={16} /> Add Staff
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
          <div className="p-2.5 bg-indigo-100 text-indigo-600 rounded-lg"><Users size={20} /></div>
          <div><p className="text-xs text-gray-500">Total Staff</p><p className="text-xl font-bold">{staff.length}</p></div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
          <div className="p-2.5 bg-green-100 text-green-600 rounded-lg"><DollarSign size={20} /></div>
          <div><p className="text-xs text-gray-500">Monthly Payroll</p><p className="text-xl font-bold">₹{totalSalary.toLocaleString()}</p></div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
          <div className="p-2.5 bg-amber-100 text-amber-600 rounded-lg"><CreditCard size={20} /></div>
          <div><p className="text-xs text-gray-500">Outstanding Loans</p><p className="text-xl font-bold">₹{totalLoans.toLocaleString()}</p></div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" placeholder="Search staff by name, role, or subject..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
      </div>

      {/* Staff Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <Users size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900">No staff found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(s => (
            <div key={s.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold text-lg">
                    {s.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{s.name}</h3>
                    <p className="text-xs text-gray-500">{s.role}</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${s.status === "active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {s.status}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                {s.subject && <div className="flex items-center gap-2 text-gray-600"><Briefcase size={14} className="text-gray-400" />{s.subject}</div>}
                <div className="flex items-center gap-2 text-gray-600"><DollarSign size={14} className="text-gray-400" />₹{Number(s.salary).toLocaleString()}/month</div>
                {Number(s.loan_balance) > 0 && (
                  <div className="flex items-center gap-2 text-amber-600"><CreditCard size={14} />Loan: ₹{Number(s.loan_balance).toLocaleString()}</div>
                )}
                {s.phone && <div className="text-xs text-gray-500">📞 {s.phone}</div>}
                {s.qualification && <div className="text-xs text-gray-500">🎓 {s.qualification}</div>}
              </div>
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
                <button onClick={() => openEdit(s)} className="flex-1 flex items-center justify-center gap-1 py-1.5 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit2 size={14} /> Edit</button>
                <button onClick={() => handleDelete(s.id)} className="flex-1 flex items-center justify-center gap-1 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={14} /> Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg animate-fade-in">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold">{editing ? "Edit Staff" : "Add Staff Member"}</h3>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                  <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="">Select Role</option><option>Teacher</option><option>Senior Teacher</option><option>Sports Teacher</option><option>Office Clerk</option><option>Peon</option><option>Librarian</option><option>Lab Assistant</option>
                  </select></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Salary (₹)</label>
                  <input type="number" value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
                  <input value={form.qualification} onChange={e => setForm({ ...form, qualification: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                {editing && <div><label className="block text-sm font-medium text-gray-700 mb-1">Loan Balance (₹)</label>
                  <input type="number" value={form.loanBalance} onChange={e => setForm({ ...form, loanBalance: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>}
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50 rounded-b-2xl">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-xl">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.name || !form.role}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                {saving ? <Loader2 size={14} className="animate-spin" /> : null} {editing ? "Update" : "Add Staff"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

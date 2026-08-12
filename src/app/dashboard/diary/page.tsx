"use client";
import { useState, useEffect } from "react";
import { BookOpen, Plus, Loader2, X, Send, MessageSquare, Calendar, CheckCircle } from "lucide-react";

interface DiaryEntry { id: number; class_id: number; teacher_id: number; date: string; subject: string; homework: string; remarks: string; sent_via_whatsapp: boolean; class_name: string; section: string; teacher_name: string; created_at: string; }
interface ClassItem { id: number; name: string; section: string; }

export default function DiaryPage() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ classId: "", subject: "", homework: "", remarks: "", date: new Date().toISOString().split("T")[0] });
  const [saving, setSaving] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/data/diary").then(r => r.json()),
      fetch("/api/data/classes").then(r => r.json()),
    ]).then(([d, c]) => { setEntries(d); setClasses(c); setLoading(false); });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const body = { ...form, classId: Number(form.classId), teacherId: 1 };
    const res = await fetch("/api/data/diary", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) {
      const fresh = await fetch("/api/data/diary").then(r => r.json());
      setEntries(fresh);
    }
    setShowForm(false);
    setForm({ classId: "", subject: "", homework: "", remarks: "", date: new Date().toISOString().split("T")[0] });
    setSaving(false);
  };

  const handleWhatsApp = async (entry: DiaryEntry) => {
    const msg = `📚 *${entry.subject}* — ${entry.class_name} ${entry.section}\n📅 ${entry.date}\n\n📝 ${entry.homework}${entry.remarks ? `\n\n💡 ${entry.remarks}` : ""}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const filteredEntries = selectedDate ? entries.filter(e => e.date === selectedDate) : entries;
  const uniqueDates = [...new Set(entries.map(e => e.date))];

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Digital Diary</h1>
          <p className="text-gray-500 text-sm mt-1">Homework & announcements with WhatsApp integration</p></div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200">
          <Plus size={16} /> New Entry
        </button>
      </div>

      {/* Date Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button onClick={() => setSelectedDate("")}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${!selectedDate ? "bg-indigo-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}>
          All Dates
        </button>
        {uniqueDates.slice(0, 7).map(d => (
          <button key={d} onClick={() => setSelectedDate(d)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${selectedDate === d ? "bg-indigo-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}>
            {new Date(d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
          </button>
        ))}
      </div>

      {/* Entries */}
      {filteredEntries.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <BookOpen size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900">No diary entries</h3>
          <p className="text-gray-500 text-sm mt-1">Create a new entry to send homework to parents.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEntries.map(entry => (
            <div key={entry.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-xs font-medium">{entry.class_name} {entry.section}</span>
                    <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded-md text-xs font-medium">{entry.subject}</span>
                  </div>
                  <p className="text-xs text-gray-500 flex items-center gap-1"><Calendar size={11} />{new Date(entry.date).toLocaleDateString()} · {entry.teacher_name}</p>
                </div>
                {entry.sent_via_whatsapp && (
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs"><CheckCircle size={10} />Sent</span>
                )}
              </div>
              <div className="bg-gray-50 rounded-lg p-3 mb-3">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{entry.homework}</p>
              </div>
              {entry.remarks && <p className="text-xs text-gray-500 mb-3">💡 {entry.remarks}</p>}
              <button onClick={() => handleWhatsApp(entry)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition-colors">
                <Send size={12} /> Share via WhatsApp
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg animate-fade-in">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold">New Diary Entry</h3>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                  <select value={form.classId} onChange={e => setForm({ ...form, classId: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="">Select</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.section}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Homework / Content</label>
                <textarea value={form.homework} onChange={e => setForm({ ...form, homework: e.target.value })} rows={4} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Enter homework details..." /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Remarks (optional)</label>
                <input value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50 rounded-b-2xl">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-xl">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.classId || !form.homework}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                {saving ? <Loader2 size={14} className="animate-spin" /> : null} Save Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

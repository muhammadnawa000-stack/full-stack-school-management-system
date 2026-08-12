"use client";
import { useState, useEffect } from "react";
import { FileText, Plus, Loader2, X, Award, BookOpen, BarChart2, ChevronRight } from "lucide-react";

interface Exam { id: number; name: string; class_id: number; subject: string; date: string; total_marks: number; term: string; }
interface ExamResult { id: number; exam_id: number; student_id: number; marks_obtained: number; grade: string; student_name: string; roll_no: string; exam_name: string; subject: string; total_marks: number; }
interface ClassItem { id: number; name: string; section: string; }

export default function ExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", classId: "", subject: "", date: "", totalMarks: "100", term: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/data/exams").then(r => r.json()),
      fetch("/api/data/classes").then(r => r.json()),
    ]).then(([e, c]) => { setExams(e); setClasses(c); setLoading(false); });
  }, []);

  const loadResults = async (exam: Exam) => {
    setSelectedExam(exam);
    const r = await fetch(`/api/data/exam-results?examId=${exam.id}`).then(r => r.json());
    setResults(r);
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch("/api/data/exams", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, classId: Number(form.classId), totalMarks: Number(form.totalMarks) }) });
    const newExam = await res.json();
    setExams([...exams, newExam]);
    setShowForm(false);
    setForm({ name: "", classId: "", subject: "", date: "", totalMarks: "100", term: "" });
    setSaving(false);
  };

  const gradeColors: Record<string, string> = { "A+": "text-green-700 bg-green-50", A: "text-green-600 bg-green-50", "B+": "text-blue-600 bg-blue-50", B: "text-blue-500 bg-blue-50", C: "text-amber-600 bg-amber-50", D: "text-red-600 bg-red-50" };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Exams & Academic Records</h1>
          <p className="text-gray-500 text-sm mt-1">{exams.length} exams configured</p></div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200">
          <Plus size={16} /> Create Exam
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Exam List */}
        <div className="lg:col-span-1 space-y-3">
          <h3 className="font-medium text-gray-700 text-sm">All Exams</h3>
          {exams.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
              <FileText size={40} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 text-sm">No exams yet</p>
            </div>
          ) : exams.map(exam => {
            const cls = classes.find(c => c.id === exam.class_id);
            return (
              <button key={exam.id} onClick={() => loadResults(exam)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${selectedExam?.id === exam.id ? "bg-indigo-50 border-indigo-200 ring-2 ring-indigo-100" : "bg-white border-gray-100 hover:border-indigo-200"}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{exam.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{exam.subject} · {cls?.name} {cls?.section}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{exam.term}</span>
                      <span className="text-xs text-gray-400">{exam.date ? new Date(exam.date).toLocaleDateString() : ""}</span>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-400" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Results */}
        <div className="lg:col-span-2">
          {selectedExam ? (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedExam.name} — {selectedExam.subject}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Total Marks: {selectedExam.total_marks} · {results.length} students</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Average</p>
                    <p className="font-bold text-indigo-600">{results.length > 0 ? (results.reduce((a, r) => a + r.marks_obtained, 0) / results.length).toFixed(1) : 0}</p>
                  </div>
                </div>
              </div>
              {results.length === 0 ? (
                <div className="p-12 text-center text-gray-400">
                  <Award size={40} className="mx-auto mb-3 opacity-50" />
                  <p>No results uploaded yet</p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Student</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Roll</th>
                      <th className="text-center px-4 py-3 font-medium text-gray-600">Marks</th>
                      <th className="text-center px-4 py-3 font-medium text-gray-600">%</th>
                      <th className="text-center px-4 py-3 font-medium text-gray-600">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.sort((a, b) => b.marks_obtained - a.marks_obtained).map((r, i) => (
                      <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="px-4 py-3 flex items-center gap-2">
                          {i < 3 && <span className="text-xs">🏅</span>}
                          <span className="font-medium text-gray-900">{r.student_name}</span>
                        </td>
                        <td className="px-4 py-3 text-gray-500">{r.roll_no}</td>
                        <td className="px-4 py-3 text-center font-medium">{r.marks_obtained}/{selectedExam.total_marks}</td>
                        <td className="px-4 py-3 text-center">{((r.marks_obtained / selectedExam.total_marks) * 100).toFixed(0)}%</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${gradeColors[r.grade] || "bg-gray-100"}`}>{r.grade}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
              <BarChart2 size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900">Select an Exam</h3>
              <p className="text-gray-500 text-sm mt-1">Click on any exam to view results and analytics</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Exam Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg animate-fade-in">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold">Create New Exam</h3>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Exam Name</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g., Unit Test 2" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                  <select value={form.classId} onChange={e => setForm({ ...form, classId: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="">Select</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.section}</option>)}</select></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Total Marks</label>
                  <input type="number" value={form.totalMarks} onChange={e => setForm({ ...form, totalMarks: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Term</label>
                  <select value={form.term} onChange={e => setForm({ ...form, term: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="">Select</option><option>Term 1</option><option>Term 2</option><option>Final</option></select></div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50 rounded-b-2xl">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-xl">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.name || !form.classId}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                {saving ? <Loader2 size={14} className="animate-spin" /> : null} Create Exam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";
import { useState, useEffect } from "react";
import { GraduationCap, Plus, Search, Filter, Users, Edit2, Trash2, X, Loader2, UserPlus, Link2 } from "lucide-react";

interface Student {
  id: number; name: string; family_id: number; class_id: number; roll_no: string;
  gender: string; dob: string; admission_date: string; sibling_discount: string;
  status: string; family_name: string; father_name: string; family_phone: string;
  class_name: string; section: string;
}

interface Family { id: number; family_name: string; father_name: string; mother_name: string; phone: string; email: string; address: string; wallet_balance: string; }
interface ClassItem { id: number; name: string; section: string; }

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [families, setFamilies] = useState<Family[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showFamilyForm, setShowFamilyForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [form, setForm] = useState({ name: "", familyId: "", classId: "", rollNo: "", gender: "male", dob: "", siblingDiscount: "0" });
  const [familyForm, setFamilyForm] = useState({ familyName: "", fatherName: "", motherName: "", phone: "", email: "", address: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/data/students").then(r => r.json()),
      fetch("/api/data/families").then(r => r.json()),
      fetch("/api/data/classes").then(r => r.json()),
    ]).then(([s, f, c]) => {
      setStudents(s); setFamilies(f); setClasses(c); setLoading(false);
    });
  }, []);

  const filtered = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.family_name?.toLowerCase().includes(search.toLowerCase()) ||
      s.roll_no?.includes(search);
    const matchClass = !filterClass || s.class_id === Number(filterClass);
    return matchSearch && matchClass;
  });

  const getSiblings = (familyId: number, studentId: number) =>
    students.filter(s => s.family_id === familyId && s.id !== studentId);

  const handleSave = async () => {
    setSaving(true);
    const method = editStudent ? "PUT" : "POST";
    const body = editStudent ? { ...form, id: editStudent.id, familyId: Number(form.familyId) || null, classId: Number(form.classId) || null }
      : { ...form, familyId: Number(form.familyId) || null, classId: Number(form.classId) || null };
    await fetch("/api/data/students", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const fresh = await fetch("/api/data/students").then(r => r.json());
    setStudents(fresh);
    setShowForm(false); setEditStudent(null);
    setForm({ name: "", familyId: "", classId: "", rollNo: "", gender: "male", dob: "", siblingDiscount: "0" });
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this student?")) return;
    await fetch(`/api/data/students?id=${id}`, { method: "DELETE" });
    setStudents(students.filter(s => s.id !== id));
  };

  const handleSaveFamily = async () => {
    setSaving(true);
    const res = await fetch("/api/data/families", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(familyForm) });
    const newFamily = await res.json();
    setFamilies([...families, newFamily]);
    setShowFamilyForm(false);
    setFamilyForm({ familyName: "", fatherName: "", motherName: "", phone: "", email: "", address: "" });
    setSaving(false);
  };

  const openEdit = (s: Student) => {
    setEditStudent(s);
    setForm({ name: s.name, familyId: String(s.family_id || ""), classId: String(s.class_id || ""), rollNo: s.roll_no || "", gender: s.gender || "male", dob: s.dob || "", siblingDiscount: s.sibling_discount || "0" });
    setShowForm(true);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students & Families</h1>
          <p className="text-gray-500 text-sm mt-1">{students.length} students across {classes.length} classes</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowFamilyForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
            <Users size={16} /> Add Family
          </button>
          <button onClick={() => { setEditStudent(null); setForm({ name: "", familyId: "", classId: "", rollNo: "", gender: "male", dob: "", siblingDiscount: "0" }); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
            <UserPlus size={16} /> Add Student
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search by name, family, or roll number..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>
        <select value={filterClass} onChange={e => setFilterClass(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
          <option value="">All Classes</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.section}</option>)}
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <GraduationCap size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900">No students found</h3>
          <p className="text-gray-500 text-sm mt-1">Try adjusting your search or add a new student.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Student</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Class</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Family</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Siblings</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Discount</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => {
                  const siblings = getSiblings(s.family_id, s.id);
                  return (
                    <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${
                            s.gender === "female" ? "bg-pink-100 text-pink-600" : "bg-blue-100 text-blue-600"
                          }`}>{s.name.charAt(0)}</div>
                          <div>
                            <p className="font-medium text-gray-900">{s.name}</p>
                            <p className="text-xs text-gray-500">Roll: {s.roll_no} · {s.gender}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded-md text-xs font-medium">
                          {s.class_name} {s.section}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-gray-900">{s.family_name}</p>
                        <p className="text-xs text-gray-500">{s.father_name}</p>
                      </td>
                      <td className="px-4 py-3">
                        {siblings.length > 0 ? (
                          <div className="flex items-center gap-1.5">
                            <Link2 size={12} className="text-indigo-500" />
                            <span className="text-xs text-gray-600">{siblings.map(si => si.name.split(" ")[0]).join(", ")}</span>
                          </div>
                        ) : <span className="text-xs text-gray-400">None</span>}
                      </td>
                      <td className="px-4 py-3">
                        {Number(s.sibling_discount) > 0 ? (
                          <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs font-medium">{s.sibling_discount}%</span>
                        ) : <span className="text-xs text-gray-400">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          s.status === "active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"
                        }`}>{s.status}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openEdit(s)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit2 size={14} /></button>
                          <button onClick={() => handleDelete(s.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Student Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg animate-fade-in">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold">{editStudent ? "Edit Student" : "Add New Student"}</h3>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Student full name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Family</label>
                  <select value={form.familyId} onChange={e => setForm({ ...form, familyId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="">Select Family</option>
                    {families.map(f => <option key={f.id} value={f.id}>{f.family_name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                  <select value={form.classId} onChange={e => setForm({ ...form, classId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="">Select Class</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.section}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Roll No</label>
                  <input value={form.rollNo} onChange={e => setForm({ ...form, rollNo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="male">Male</option><option value="female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                  <input type="date" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sibling Discount %</label>
                  <input type="number" value={form.siblingDiscount} onChange={e => setForm({ ...form, siblingDiscount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50 rounded-b-2xl">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-xl">Cancel</button>
              <button onClick={handleSave} disabled={saving || !form.name}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                {saving ? <Loader2 size={14} className="animate-spin" /> : null} {editStudent ? "Update" : "Add Student"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Family Form Modal */}
      {showFamilyForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg animate-fade-in">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold">Register New Family</h3>
              <button onClick={() => setShowFamilyForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Family Name</label>
                  <input value={familyForm.familyName} onChange={e => setFamilyForm({ ...familyForm, familyName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g., Sharma Family" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Father&apos;s Name</label>
                  <input value={familyForm.fatherName} onChange={e => setFamilyForm({ ...familyForm, fatherName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mother&apos;s Name</label>
                  <input value={familyForm.motherName} onChange={e => setFamilyForm({ ...familyForm, motherName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input value={familyForm.phone} onChange={e => setFamilyForm({ ...familyForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input value={familyForm.email} onChange={e => setFamilyForm({ ...familyForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <textarea value={familyForm.address} onChange={e => setFamilyForm({ ...familyForm, address: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" rows={2} />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50 rounded-b-2xl">
              <button onClick={() => setShowFamilyForm(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-xl">Cancel</button>
              <button onClick={handleSaveFamily} disabled={saving || !familyForm.familyName}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                {saving ? <Loader2 size={14} className="animate-spin" /> : null} Register Family
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

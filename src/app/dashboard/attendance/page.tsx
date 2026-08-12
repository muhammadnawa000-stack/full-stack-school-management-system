"use client";
import { useState, useEffect } from "react";
import { ClipboardCheck, Loader2, CheckCircle, XCircle, Clock, AlertTriangle, Save } from "lucide-react";

interface AttRecord { id: number; student_id: number; date: string; status: string; student_name: string; roll_no: string; class_name: string; section: string; }
interface Student { id: number; name: string; roll_no: string; class_id: number; class_name: string; section: string; }
interface ClassItem { id: number; name: string; section: string; }

export default function AttendancePage() {
  const [records, setRecords] = useState<AttRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [markingMode, setMarkingMode] = useState(false);
  const [marks, setMarks] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`/api/data/attendance?date=${date}`).then(r => r.json()),
      fetch("/api/data/students").then(r => r.json()),
      fetch("/api/data/classes").then(r => r.json()),
    ]).then(([a, s, c]) => {
      setRecords(a); setStudents(s); setClasses(c); setLoading(false);
    });
  }, [date]);

  const classStudents = students.filter(s => !selectedClass || s.class_id === Number(selectedClass));
  const classRecords = records.filter(r => !selectedClass || classStudents.some(s => s.id === r.student_id));

  const startMarking = () => {
    setMarkingMode(true);
    const initial: Record<number, string> = {};
    classStudents.forEach(s => {
      const existing = records.find(r => r.student_id === s.id);
      initial[s.id] = existing?.status || "present";
    });
    setMarks(initial);
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    const attendanceRecords = Object.entries(marks).map(([studentId, status]) => ({
      studentId: Number(studentId), status,
    }));
    await fetch("/api/data/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, records: attendanceRecords }),
    });
    const fresh = await fetch(`/api/data/attendance?date=${date}`).then(r => r.json());
    setRecords(fresh);
    setMarkingMode(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    setSaving(false);
  };

  const statusColors: Record<string, string> = {
    present: "bg-green-100 text-green-700 border-green-200",
    absent: "bg-red-100 text-red-700 border-red-200",
    late: "bg-amber-100 text-amber-700 border-amber-200",
    leave: "bg-blue-100 text-blue-700 border-blue-200",
  };

  const statusIcons: Record<string, typeof CheckCircle> = {
    present: CheckCircle, absent: XCircle, late: Clock, leave: AlertTriangle,
  };

  const presentCount = classRecords.filter(r => r.status === "present").length;
  const absentCount = classRecords.filter(r => r.status === "absent").length;
  const lateCount = classRecords.filter(r => r.status === "late").length;

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Attendance Management</h1>
          <p className="text-gray-500 text-sm mt-1">Mark and track student attendance</p>
        </div>
        {!markingMode ? (
          <button onClick={startMarking} disabled={!selectedClass}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 shadow-lg shadow-indigo-200">
            <ClipboardCheck size={16} /> Mark Attendance
          </button>
        ) : (
          <button onClick={handleSaveAttendance} disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700 disabled:opacity-50 shadow-lg shadow-green-200">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save Attendance
          </button>
        )}
      </div>

      {saved && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle size={16} /> Attendance saved successfully!
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
          <option value="">All Classes</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.section}</option>)}
        </select>
        <input type="date" value={date} onChange={e => setDate(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">{classRecords.length || classStudents.length}</p>
          <p className="text-xs text-gray-500">Total</p>
        </div>
        <div className="bg-green-50 rounded-xl border border-green-100 p-4 text-center">
          <p className="text-2xl font-bold text-green-700">{presentCount}</p>
          <p className="text-xs text-green-600">Present</p>
        </div>
        <div className="bg-red-50 rounded-xl border border-red-100 p-4 text-center">
          <p className="text-2xl font-bold text-red-700">{absentCount}</p>
          <p className="text-xs text-red-600">Absent</p>
        </div>
        <div className="bg-amber-50 rounded-xl border border-amber-100 p-4 text-center">
          <p className="text-2xl font-bold text-amber-700">{lateCount}</p>
          <p className="text-xs text-amber-600">Late</p>
        </div>
      </div>

      {/* Marking Mode */}
      {markingMode ? (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 bg-indigo-50 border-b border-indigo-100 flex items-center gap-2">
            <ClipboardCheck size={16} className="text-indigo-600" />
            <span className="text-sm font-medium text-indigo-700">Marking attendance for {date}</span>
          </div>
          <div className="divide-y divide-gray-50">
            {classStudents.map(s => (
              <div key={s.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-bold">{s.name.charAt(0)}</div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{s.name}</p>
                    <p className="text-xs text-gray-500">Roll: {s.roll_no}</p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {(["present", "absent", "late", "leave"] as const).map(status => {
                    const Icon = statusIcons[status];
                    return (
                      <button key={status} onClick={() => setMarks({ ...marks, [s.id]: status })}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                          marks[s.id] === status ? statusColors[status] + " ring-2 ring-offset-1 ring-current" : "border-gray-200 text-gray-400 hover:border-gray-300"
                        }`}>
                        <Icon size={12} className="inline mr-1" />{status}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* View Mode */
        classRecords.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
            <ClipboardCheck size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900">No attendance records</h3>
            <p className="text-gray-500 text-sm mt-1">Select a class and mark attendance for today.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Student</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Class</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Roll No</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {classRecords.map(r => {
                    const Icon = statusIcons[r.status] || CheckCircle;
                    return (
                      <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="px-4 py-3 font-medium text-gray-900">{r.student_name}</td>
                        <td className="px-4 py-3 text-gray-600">{r.class_name} {r.section}</td>
                        <td className="px-4 py-3 text-gray-600">{r.roll_no}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[r.status]}`}>
                            <Icon size={12} />{r.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  );
}

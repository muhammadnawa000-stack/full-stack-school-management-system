"use client";
import { useState, useEffect } from "react";
import { Shield, Loader2, Activity, Search, Filter, User, Clock } from "lucide-react";

interface LogEntry { id: number; user_id: number; user_name: string; action: string; entity: string; entity_id: number | null; details: string; ip_address: string; created_at: string; }

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterAction, setFilterAction] = useState("");

  useEffect(() => {
    fetch("/api/data/logs").then(r => r.json()).then(d => {
      const sorted = Array.isArray(d) ? d.sort((a: LogEntry, b: LogEntry) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()) : [];
      setLogs(sorted);
      setLoading(false);
    });
  }, []);

  const filtered = logs.filter(l => {
    const matchSearch = l.user_name?.toLowerCase().includes(search.toLowerCase()) ||
      l.details?.toLowerCase().includes(search.toLowerCase()) ||
      l.entity?.toLowerCase().includes(search.toLowerCase());
    const matchAction = !filterAction || l.action === filterAction;
    return matchSearch && matchAction;
  });

  const actionColors: Record<string, string> = {
    create: "bg-green-100 text-green-700", update: "bg-blue-100 text-blue-700",
    delete: "bg-red-100 text-red-700", login: "bg-purple-100 text-purple-700",
    view: "bg-gray-100 text-gray-700",
  };

  const actionIcons: Record<string, string> = {
    create: "➕", update: "✏️", delete: "🗑️", login: "🔐", view: "👁️",
  };

  const uniqueActions = [...new Set(logs.map(l => l.action))];

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Activity Logs</h1>
        <p className="text-gray-500 text-sm mt-1">Complete audit trail of system activities</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search by user, details, or entity..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>
        <select value={filterAction} onChange={e => setFilterAction(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
          <option value="">All Actions</option>
          {uniqueActions.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {uniqueActions.map(action => (
          <div key={action} className="bg-white rounded-xl border border-gray-100 p-3 text-center">
            <p className="text-lg font-bold text-gray-900">{logs.filter(l => l.action === action).length}</p>
            <p className="text-xs text-gray-500 capitalize">{action}</p>
          </div>
        ))}
      </div>

      {/* Timeline */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <Shield size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900">No activity logs</h3>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
          {filtered.map(log => (
            <div key={log.id} className="flex items-start gap-4 p-4 hover:bg-gray-50/50 transition-colors">
              <div className={`mt-0.5 p-2 rounded-full ${actionColors[log.action] || "bg-gray-100"}`}>
                <Activity size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-gray-900 text-sm">{log.user_name}</span>
                  <span className={`px-1.5 py-0 rounded text-[10px] font-medium ${actionColors[log.action] || "bg-gray-100"}`}>
                    {actionIcons[log.action] || "📋"} {log.action}
                  </span>
                  {log.entity && <span className="text-xs text-gray-400">on {log.entity}</span>}
                </div>
                <p className="text-sm text-gray-600 mt-0.5">{log.details}</p>
                <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                  <Clock size={10} />
                  {new Date(log.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

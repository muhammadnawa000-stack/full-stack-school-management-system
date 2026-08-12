"use client";
import { useState, useRef, useEffect } from "react";
import { Bot, Send, Loader2, Sparkles, User, RotateCcw, Lightbulb } from "lucide-react";

interface Message { role: "user" | "assistant"; content: string; }

const SUGGESTIONS = [
  "Show me the fee collection summary for this month",
  "Which students have overdue fees?",
  "Give me an attendance analysis report",
  "How many siblings have discount applied?",
  "What is our profit/loss for this quarter?",
  "List staff with pending loan balances",
  "Summary of today's diary entries",
  "Recommend ways to improve fee collection",
];

export default function AIPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "👋 Hello! I'm your AI School Assistant. I can help you with:\n\n" +
        "📊 **Financial Reports** — Fee collection, P&L analysis\n" +
        "👨‍🎓 **Student Insights** — Attendance patterns, academic performance\n" +
        "💰 **Fee Management** — Overdue alerts, collection strategies\n" +
        "👥 **Staff Management** — Salary summaries, loan tracking\n" +
        "📝 **Quick Reports** — Generate summaries on demand\n\n" +
        "How can I help you today?"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const generateResponse = async (query: string): Promise<string> => {
    // Fetch data to build contextual responses
    const [stats, feeData, staffData] = await Promise.all([
      fetch("/api/data/dashboard-stats").then(r => r.json()).catch(() => null),
      fetch("/api/data/fees?status=overdue").then(r => r.json()).catch(() => []),
      fetch("/api/data/staff").then(r => r.json()).catch(() => []),
    ]);

    const q = query.toLowerCase();

    if (q.includes("fee") && (q.includes("overdue") || q.includes("pending") || q.includes("due"))) {
      const overdueList = Array.isArray(feeData) ? feeData.slice(0, 8) : [];
      let response = `📋 **Overdue Fee Report**\n\nTotal overdue amount: **₹${stats?.overdueFees ? Number(stats.overdueFees).toLocaleString() : '0'}**\n\n`;
      if (overdueList.length > 0) {
        response += "| Student | Month | Amount |\n|---------|-------|--------|\n";
        overdueList.forEach((f: { student_name?: string; month?: string; net_amount?: string }) => {
          response += `| ${f.student_name || 'N/A'} | ${f.month || 'N/A'} | ₹${Number(f.net_amount || 0).toLocaleString()} |\n`;
        });
        response += "\n\n💡 **Recommendation:** Send automated WhatsApp reminders to parents with overdue fees. Consider offering a 5% early payment discount for next month.";
      } else {
        response += "✅ Great news! No overdue fees at the moment.";
      }
      return response;
    }

    if (q.includes("fee") && (q.includes("collect") || q.includes("summary") || q.includes("month"))) {
      return `📊 **Fee Collection Summary**\n\n` +
        `• Total Fees Generated: **₹${stats ? (Number(stats.paidFees) + Number(stats.pendingFees) + Number(stats.overdueFees)).toLocaleString() : '0'}**\n` +
        `• Collected: **₹${stats ? Number(stats.paidFees).toLocaleString() : '0'}** ✅\n` +
        `• Pending: **₹${stats ? Number(stats.pendingFees).toLocaleString() : '0'}** ⏳\n` +
        `• Overdue: **₹${stats ? Number(stats.overdueFees).toLocaleString() : '0'}** ❗\n\n` +
        `Collection Rate: **${stats ? Math.round((Number(stats.paidFees) / (Number(stats.paidFees) + Number(stats.pendingFees) + Number(stats.overdueFees))) * 100) : 0}%**\n\n` +
        `💡 **Tip:** Enable auto-reminders 3 days before due date to improve collection rate by 15-20%.`;
    }

    if (q.includes("attendance") || q.includes("present") || q.includes("absent")) {
      return `📋 **Attendance Analysis**\n\n` +
        `• Students Present Today: **${stats?.presentToday || 0}**\n` +
        `• Total Marked: **${stats?.totalToday || 0}**\n` +
        `• Attendance Rate: **${stats?.totalToday ? Math.round((stats.presentToday / stats.totalToday) * 100) : 0}%**\n\n` +
        `📈 The attendance rate is ${stats?.totalToday && (stats.presentToday / stats.totalToday) > 0.85 ? "above average — keep up the good work! 🎉" : "below the 85% target. Consider:\n- Sending morning reminders to parents\n- Investigating patterns of chronic absenteeism\n- Rewarding classes with best attendance"}`;
    }

    if (q.includes("profit") || q.includes("loss") || q.includes("revenue") || q.includes("quarter")) {
      const income = Number(stats?.totalIncome || 0);
      const expense = Number(stats?.totalExpense || 0);
      const profit = income - expense;
      return `💰 **Profit & Loss Summary**\n\n` +
        `| Category | Amount |\n|----------|--------|\n` +
        `| Total Income | ₹${income.toLocaleString()} |\n` +
        `| Total Expenses | ₹${expense.toLocaleString()} |\n` +
        `| **Net ${profit >= 0 ? 'Profit' : 'Loss'}** | **₹${Math.abs(profit).toLocaleString()}** |\n\n` +
        `${profit >= 0 ? "✅ The school is operating profitably!" : "⚠️ The school is running at a loss."}\n\n` +
        `💡 **Recommendations:**\n- Review salary expenses (usually 50-60% of costs)\n- Explore additional revenue streams like summer camps\n- Negotiate better rates for utilities and supplies`;
    }

    if (q.includes("staff") || q.includes("loan") || q.includes("salary")) {
      const staffList = Array.isArray(staffData) ? staffData : [];
      const totalSalary = staffList.reduce((a: number, s: { salary?: string }) => a + Number(s.salary || 0), 0);
      const withLoans = staffList.filter((s: { loan_balance?: string }) => Number(s.loan_balance || 0) > 0);
      const totalLoans = withLoans.reduce((a: number, s: { loan_balance?: string }) => a + Number(s.loan_balance || 0), 0);
      return `👥 **Staff & Salary Summary**\n\n` +
        `• Total Staff: **${staffList.length}**\n` +
        `• Monthly Payroll: **₹${totalSalary.toLocaleString()}**\n` +
        `• Staff with Loans: **${withLoans.length}**\n` +
        `• Total Loan Outstanding: **₹${totalLoans.toLocaleString()}**\n\n` +
        (withLoans.length > 0 ? `📋 **Loan Details:**\n${withLoans.map((s: { name?: string; loan_balance?: string }) => `- ${s.name}: ₹${Number(s.loan_balance || 0).toLocaleString()}`).join('\n')}\n\n` : '') +
        `💡 Consider implementing a structured EMI deduction system for staff loans.`;
    }

    if (q.includes("sibling") || q.includes("discount") || q.includes("family")) {
      return `👨‍👩‍👧‍👦 **Sibling & Family Report**\n\n` +
        `• Total Families: **${stats?.families || 0}**\n` +
        `• Total Students: **${stats?.students || 0}**\n\n` +
        `The sibling discount program helps retain families with multiple children. Common discount tiers:\n` +
        `- 2nd child: **10% discount**\n` +
        `- 3rd child: **15% discount**\n\n` +
        `💡 This is applied automatically during fee generation based on family records.`;
    }

    if (q.includes("diary") || q.includes("homework")) {
      return `📔 **Digital Diary Summary**\n\n` +
        `The diary system allows teachers to:\n` +
        `- Post daily homework assignments\n` +
        `- Share via WhatsApp to parent groups\n` +
        `- Track which entries have been sent\n\n` +
        `💡 **Tip:** Encourage teachers to post diary entries by 3 PM daily for timely parent notifications.`;
    }

    return `I understand you're asking about: **"${query}"**\n\n` +
      `Based on our school data:\n` +
      `- 📊 **${stats?.students || 0} students** enrolled across multiple classes\n` +
      `- 👥 **${stats?.staff || 0} staff members** on payroll\n` +
      `- 💰 **₹${stats ? Number(stats.paidFees).toLocaleString() : '0'}** fees collected\n\n` +
      `Could you be more specific? I can help with:\n` +
      `1. Fee collection & overdue analysis\n` +
      `2. Attendance reports\n` +
      `3. Financial P&L summaries\n` +
      `4. Staff & salary management\n` +
      `5. Student & family insights`;
  };

  const handleSend = async (text?: string) => {
    const query = text || input;
    if (!query.trim()) return;
    setMessages(prev => [...prev, { role: "user", content: query }]);
    setInput("");
    setLoading(true);
    try {
      const response = await generateResponse(query);
      setMessages(prev => [...prev, { role: "assistant", content: response }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }]);
    }
    setLoading(false);
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Sparkles size={24} className="text-indigo-600" /> AI Assistant
          </h1>
          <p className="text-gray-500 text-sm mt-1">Your intelligent school management companion</p>
        </div>
        <button onClick={() => setMessages([messages[0]])}
          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">
          <RotateCcw size={14} /> New Chat
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 flex flex-col" style={{ height: "calc(100vh - 240px)" }}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
              {msg.role === "assistant" && (
                <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot size={16} className="text-white" />
                </div>
              )}
              <div className={`max-w-2xl px-4 py-3 rounded-2xl text-sm ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-md"
                  : "bg-gray-50 text-gray-800 rounded-bl-md border border-gray-100"
              }`}>
                <div className="whitespace-pre-wrap leading-relaxed" dangerouslySetInnerHTML={{
                  __html: msg.content
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\n/g, '<br/>')
                    .replace(/\|(.+)\|/g, (match) => `<code class="text-xs">${match}</code>`)
                }} />
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <User size={16} />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                <Bot size={16} className="text-white" />
              </div>
              <div className="bg-gray-50 rounded-2xl rounded-bl-md px-4 py-3 border border-gray-100">
                <Loader2 size={16} className="animate-spin text-indigo-600" />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="px-4 pb-3">
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
              <Lightbulb size={12} /> Try asking:
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.slice(0, 4).map(s => (
                <button key={s} onClick={() => handleSend(s)}
                  className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-medium hover:bg-indigo-100 transition-colors">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSend()}
              placeholder="Ask me anything about your school..."
              className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
            <button onClick={() => handleSend()} disabled={loading || !input.trim()}
              className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 transition-all">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

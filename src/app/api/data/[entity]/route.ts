import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { students, families, classes, staff, fees, attendance, exams, examResults, diaryEntries, chatMessages, transactions, salaryPayments, activityLogs, users, staffAttendance } from "@/db/schema";
import { eq, desc, and, sql, or } from "drizzle-orm";

type Params = Promise<{ entity: string }>;

const tableMap: Record<string, typeof students | typeof families | typeof classes | typeof staff | typeof fees | typeof attendance | typeof exams | typeof examResults | typeof diaryEntries | typeof chatMessages | typeof transactions | typeof salaryPayments | typeof activityLogs | typeof users | typeof staffAttendance> = {
  students, families, classes, staff, fees, attendance, exams, "exam-results": examResults,
  diary: diaryEntries, chat: chatMessages, transactions, "salary-payments": salaryPayments,
  logs: activityLogs, users, "staff-attendance": staffAttendance,
};

export async function GET(req: NextRequest, { params }: { params: Params }) {
  try {
    const { entity } = await params;
    const url = new URL(req.url);
    
    if (entity === "dashboard-stats") {
      const [studentCount] = await db.select({ count: sql<number>`count(*)::int` }).from(students);
      const [staffCount] = await db.select({ count: sql<number>`count(*)::int` }).from(staff);
      const [familyCount] = await db.select({ count: sql<number>`count(*)::int` }).from(families);
      const [paidFees] = await db.select({ total: sql<string>`COALESCE(sum(net_amount),0)` }).from(fees).where(eq(fees.status, "paid"));
      const [pendingFees] = await db.select({ total: sql<string>`COALESCE(sum(net_amount),0)` }).from(fees).where(eq(fees.status, "pending"));
      const [overdueFees] = await db.select({ total: sql<string>`COALESCE(sum(net_amount),0)` }).from(fees).where(eq(fees.status, "overdue"));
      const [totalIncome] = await db.select({ total: sql<string>`COALESCE(sum(amount),0)` }).from(transactions).where(eq(transactions.type, "income"));
      const [totalExpense] = await db.select({ total: sql<string>`COALESCE(sum(amount),0)` }).from(transactions).where(eq(transactions.type, "expense"));
      const todayStr = new Date().toISOString().split("T")[0];
      const [presentToday] = await db.select({ count: sql<number>`count(*)::int` }).from(attendance).where(and(eq(attendance.date, todayStr), eq(attendance.status, "present")));
      const [totalToday] = await db.select({ count: sql<number>`count(*)::int` }).from(attendance).where(eq(attendance.date, todayStr));
      const recentLogs = await db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).limit(5);
      const monthlyRevenue = await db.execute(sql`SELECT to_char(date::date, 'Mon') as month, type, SUM(amount::numeric) as total FROM transactions GROUP BY to_char(date::date, 'Mon'), to_char(date::date, 'MM'), type ORDER BY to_char(date::date, 'MM')`);
      return NextResponse.json({
        students: studentCount.count, staff: staffCount.count, families: familyCount.count,
        paidFees: paidFees.total, pendingFees: pendingFees.total, overdueFees: overdueFees.total,
        totalIncome: totalIncome.total, totalExpense: totalExpense.total,
        presentToday: presentToday.count, totalToday: totalToday.count,
        recentLogs, monthlyRevenue: monthlyRevenue.rows,
      });
    }

    if (entity === "students") {
      const rows = await db.execute(sql`
        SELECT s.*, f.family_name, f.father_name, f.phone as family_phone, c.name as class_name, c.section
        FROM students s
        LEFT JOIN families f ON s.family_id = f.id
        LEFT JOIN classes c ON s.class_id = c.id
        ORDER BY s.name
      `);
      return NextResponse.json(rows.rows);
    }

    if (entity === "fees") {
      const studentId = url.searchParams.get("studentId");
      const status = url.searchParams.get("status");
      let q = sql`SELECT f.*, s.name as student_name, c.name as class_name, c.section
        FROM fees f
        LEFT JOIN students s ON f.student_id = s.id
        LEFT JOIN classes c ON s.class_id = c.id WHERE 1=1`;
      if (studentId) q = sql`${q} AND f.student_id = ${Number(studentId)}`;
      if (status) q = sql`${q} AND f.status = ${status}`;
      q = sql`${q} ORDER BY f.due_date DESC`;
      const rows = await db.execute(q);
      return NextResponse.json(rows.rows);
    }

    if (entity === "attendance") {
      const dateParam = url.searchParams.get("date") || new Date().toISOString().split("T")[0];
      const classId = url.searchParams.get("classId");
      let q = sql`SELECT a.*, s.name as student_name, s.roll_no, c.name as class_name, c.section
        FROM attendance a
        LEFT JOIN students s ON a.student_id = s.id
        LEFT JOIN classes c ON s.class_id = c.id
        WHERE a.date = ${dateParam}`;
      if (classId) q = sql`${q} AND s.class_id = ${Number(classId)}`;
      q = sql`${q} ORDER BY s.name`;
      const rows = await db.execute(q);
      return NextResponse.json(rows.rows);
    }

    if (entity === "exam-results") {
      const examId = url.searchParams.get("examId");
      let q = sql`SELECT er.*, s.name as student_name, s.roll_no, e.name as exam_name, e.subject, e.total_marks
        FROM exam_results er
        LEFT JOIN students s ON er.student_id = s.id
        LEFT JOIN exams e ON er.exam_id = e.id WHERE 1=1`;
      if (examId) q = sql`${q} AND er.exam_id = ${Number(examId)}`;
      q = sql`${q} ORDER BY s.name`;
      const rows = await db.execute(q);
      return NextResponse.json(rows.rows);
    }

    if (entity === "chat") {
      const userId = url.searchParams.get("userId");
      if (userId) {
        const rows = await db.execute(sql`
          SELECT cm.*, 
            su.name as sender_name, su.role as sender_role,
            ru.name as receiver_name, ru.role as receiver_role
          FROM chat_messages cm
          LEFT JOIN users su ON cm.sender_id = su.id
          LEFT JOIN users ru ON cm.receiver_id = ru.id
          WHERE cm.sender_id = ${Number(userId)} OR cm.receiver_id = ${Number(userId)}
          ORDER BY cm.created_at
        `);
        return NextResponse.json(rows.rows);
      }
    }

    if (entity === "diary") {
      const rows = await db.execute(sql`
        SELECT d.*, c.name as class_name, c.section, u.name as teacher_name
        FROM diary_entries d
        LEFT JOIN classes c ON d.class_id = c.id
        LEFT JOIN users u ON d.teacher_id = u.id
        ORDER BY d.date DESC, d.created_at DESC
      `);
      return NextResponse.json(rows.rows);
    }

    if (entity === "finance-summary") {
      const monthly = await db.execute(sql`
        SELECT to_char(date::date, 'YYYY-MM') as month, type, SUM(amount::numeric) as total
        FROM transactions GROUP BY to_char(date::date, 'YYYY-MM'), type ORDER BY month
      `);
      const byCategory = await db.execute(sql`
        SELECT category, type, SUM(amount::numeric) as total
        FROM transactions GROUP BY category, type ORDER BY total DESC
      `);
      const allTxns = await db.select().from(transactions).orderBy(desc(transactions.date));
      return NextResponse.json({ monthly: monthly.rows, byCategory: byCategory.rows, transactions: allTxns });
    }

    if (entity === "staff") {
      const rows = await db.execute(sql`SELECT s.*, u.email as user_email FROM staff s LEFT JOIN users u ON s.user_id = u.id ORDER BY s.name`);
      return NextResponse.json(rows.rows);
    }

    const table = tableMap[entity];
    if (!table) return NextResponse.json({ error: "Unknown entity" }, { status: 400 });
    const rows = await db.select().from(table);
    return NextResponse.json(rows);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Params }) {
  try {
    const { entity } = await params;
    const body = await req.json();

    if (entity === "students") {
      const [row] = await db.insert(students).values({
        name: body.name, familyId: body.familyId || null, classId: body.classId || null,
        rollNo: body.rollNo, gender: body.gender, dob: body.dob,
        admissionDate: body.admissionDate || new Date().toISOString().split("T")[0],
        siblingDiscount: body.siblingDiscount || "0", status: "active",
      }).returning();
      return NextResponse.json(row);
    }

    if (entity === "families") {
      const [row] = await db.insert(families).values({
        familyName: body.familyName, fatherName: body.fatherName, motherName: body.motherName,
        phone: body.phone, email: body.email, address: body.address,
      }).returning();
      return NextResponse.json(row);
    }

    if (entity === "fees") {
      const receiptNo = body.status === "paid" ? `RCP-${Date.now()}` : null;
      const [row] = await db.insert(fees).values({
        studentId: body.studentId, type: body.type || "Tuition Fee",
        amount: body.amount, discount: body.discount || "0",
        netAmount: body.netAmount || body.amount, dueDate: body.dueDate,
        paidDate: body.status === "paid" ? new Date().toISOString().split("T")[0] : null,
        status: body.status || "pending", receiptNo, month: body.month,
      }).returning();
      return NextResponse.json(row);
    }

    if (entity === "pay-fee") {
      const [row] = await db.update(fees).set({
        status: "paid", paidDate: new Date().toISOString().split("T")[0],
        receiptNo: `RCP-${Date.now()}`,
      }).where(eq(fees.id, body.feeId)).returning();
      return NextResponse.json(row);
    }

    if (entity === "attendance") {
      if (Array.isArray(body.records)) {
        const values = body.records.map((r: { studentId: number; status: string; remarks?: string }) => ({
          studentId: r.studentId, date: body.date, status: r.status as "present" | "absent" | "late" | "leave", remarks: r.remarks || null,
        }));
        // Delete existing for date
        await db.delete(attendance).where(
          and(eq(attendance.date, body.date),
            sql`student_id IN (${sql.join(body.records.map((r: { studentId: number }) => sql`${r.studentId}`), sql`, `)})`)
        );
        const rows = await db.insert(attendance).values(values).returning();
        return NextResponse.json(rows);
      }
    }

    if (entity === "diary") {
      const [row] = await db.insert(diaryEntries).values({
        classId: body.classId, teacherId: body.teacherId, date: body.date || new Date().toISOString().split("T")[0],
        subject: body.subject, homework: body.homework, remarks: body.remarks,
        sentViaWhatsapp: body.sentViaWhatsapp || false,
      }).returning();
      return NextResponse.json(row);
    }

    if (entity === "chat") {
      const [row] = await db.insert(chatMessages).values({
        senderId: body.senderId, receiverId: body.receiverId, message: body.message,
      }).returning();
      return NextResponse.json(row);
    }

    if (entity === "transactions") {
      const [row] = await db.insert(transactions).values({
        type: body.type, category: body.category, amount: body.amount,
        description: body.description, date: body.date || new Date().toISOString().split("T")[0],
      }).returning();
      return NextResponse.json(row);
    }

    if (entity === "staff") {
      const [row] = await db.insert(staff).values({
        name: body.name, role: body.role, subject: body.subject,
        salary: body.salary, joiningDate: body.joiningDate, phone: body.phone,
        email: body.email, qualification: body.qualification,
      }).returning();
      return NextResponse.json(row);
    }

    if (entity === "exams") {
      const [row] = await db.insert(exams).values({
        name: body.name, classId: body.classId, subject: body.subject,
        date: body.date, totalMarks: body.totalMarks, term: body.term,
      }).returning();
      return NextResponse.json(row);
    }

    if (entity === "logs") {
      const [row] = await db.insert(activityLogs).values({
        userId: body.userId, userName: body.userName, action: body.action,
        entity: body.entity, entityId: body.entityId, details: body.details,
      }).returning();
      return NextResponse.json(row);
    }

    return NextResponse.json({ error: "Unknown entity" }, { status: 400 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Params }) {
  try {
    const { entity } = await params;
    const body = await req.json();
    const id = body.id;

    if (entity === "students") {
      const [row] = await db.update(students).set({
        name: body.name, familyId: body.familyId, classId: body.classId,
        rollNo: body.rollNo, gender: body.gender, dob: body.dob,
        siblingDiscount: body.siblingDiscount, status: body.status,
      }).where(eq(students.id, id)).returning();
      return NextResponse.json(row);
    }

    if (entity === "staff") {
      const [row] = await db.update(staff).set({
        name: body.name, role: body.role, subject: body.subject,
        salary: body.salary, phone: body.phone, email: body.email,
        loanBalance: body.loanBalance, status: body.status, qualification: body.qualification,
      }).where(eq(staff.id, id)).returning();
      return NextResponse.json(row);
    }

    if (entity === "families") {
      const [row] = await db.update(families).set({
        familyName: body.familyName, fatherName: body.fatherName, motherName: body.motherName,
        phone: body.phone, email: body.email, address: body.address, walletBalance: body.walletBalance,
      }).where(eq(families.id, id)).returning();
      return NextResponse.json(row);
    }

    return NextResponse.json({ error: "Unknown entity" }, { status: 400 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Params }) {
  try {
    const { entity } = await params;
    const url = new URL(req.url);
    const id = Number(url.searchParams.get("id"));

    const table = tableMap[entity];
    if (!table) return NextResponse.json({ error: "Unknown entity" }, { status: 400 });

    await db.delete(table).where(eq((table as typeof students).id, id));
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

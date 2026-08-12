import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, families, classes, students, staff, fees, attendance, exams, examResults, diaryEntries, chatMessages, transactions, salaryPayments, activityLogs, staffAttendance } from "@/db/schema";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";

export async function POST() {
  try {
    // Clear existing data
    await db.execute(sql`TRUNCATE activity_logs, chat_messages, diary_entries, exam_results, exams, staff_attendance, attendance, salary_payments, fees, students, staff, classes, families, transactions, users RESTART IDENTITY CASCADE`);

    const hash = await bcrypt.hash("password123", 10);

    // Users
    const userRows = await db.insert(users).values([
      { email: "owner@school.com", password: hash, name: "Rajesh Kumar", role: "owner" as const, phone: "9876543210" },
      { email: "admin@school.com", password: hash, name: "Priya Sharma", role: "admin" as const, phone: "9876543211" },
      { email: "math@school.com", password: hash, name: "Anil Verma", role: "teacher" as const, phone: "9876543212" },
      { email: "english@school.com", password: hash, name: "Sunita Devi", role: "teacher" as const, phone: "9876543213" },
      { email: "science@school.com", password: hash, name: "Dr. Ramesh Gupta", role: "teacher" as const, phone: "9876543214" },
      { email: "hindi@school.com", password: hash, name: "Meera Joshi", role: "teacher" as const, phone: "9876543215" },
      { email: "sports@school.com", password: hash, name: "Vikram Singh", role: "teacher" as const, phone: "9876543216" },
      { email: "computer@school.com", password: hash, name: "Neha Patel", role: "teacher" as const, phone: "9876543217" },
      { email: "parent1@email.com", password: hash, name: "Suresh Agarwal", role: "parent" as const, phone: "9988776601" },
      { email: "parent2@email.com", password: hash, name: "Manoj Tiwari", role: "parent" as const, phone: "9988776602" },
      { email: "parent3@email.com", password: hash, name: "Deepak Saxena", role: "parent" as const, phone: "9988776603" },
      { email: "parent4@email.com", password: hash, name: "Amit Chaudhary", role: "parent" as const, phone: "9988776604" },
      { email: "parent5@email.com", password: hash, name: "Rakesh Mehta", role: "parent" as const, phone: "9988776605" },
      { email: "parent6@email.com", password: hash, name: "Vijay Pandey", role: "parent" as const, phone: "9988776606" },
      { email: "parent7@email.com", password: hash, name: "Sanjay Rao", role: "parent" as const, phone: "9988776607" },
      { email: "parent8@email.com", password: hash, name: "Ashok Mishra", role: "parent" as const, phone: "9988776608" },
      { email: "clerk@school.com", password: hash, name: "Ramesh Clerk", role: "staff" as const, phone: "9876543218" },
      { email: "peon@school.com", password: hash, name: "Shyam Lal", role: "staff" as const, phone: "9876543219" },
    ]).returning();

    // Families
    const familyRows = await db.insert(families).values([
      { familyName: "Agarwal Family", parentUserId: userRows[8].id, fatherName: "Suresh Agarwal", motherName: "Kavita Agarwal", phone: "9988776601", email: "parent1@email.com", address: "12, MG Road, Sector 5", walletBalance: "5000" },
      { familyName: "Tiwari Family", parentUserId: userRows[9].id, fatherName: "Manoj Tiwari", motherName: "Anita Tiwari", phone: "9988776602", email: "parent2@email.com", address: "45, Gandhi Nagar", walletBalance: "2500" },
      { familyName: "Saxena Family", parentUserId: userRows[10].id, fatherName: "Deepak Saxena", motherName: "Pooja Saxena", phone: "9988776603", email: "parent3@email.com", address: "78, Nehru Colony", walletBalance: "0" },
      { familyName: "Chaudhary Family", parentUserId: userRows[11].id, fatherName: "Amit Chaudhary", motherName: "Ritu Chaudhary", phone: "9988776604", email: "parent4@email.com", address: "23, Rajendra Place", walletBalance: "8000" },
      { familyName: "Mehta Family", parentUserId: userRows[12].id, fatherName: "Rakesh Mehta", motherName: "Seema Mehta", phone: "9988776605", email: "parent5@email.com", address: "56, Vikas Puri", walletBalance: "1200" },
      { familyName: "Pandey Family", parentUserId: userRows[13].id, fatherName: "Vijay Pandey", motherName: "Sunita Pandey", phone: "9988776606", email: "parent6@email.com", address: "89, Ashok Vihar", walletBalance: "3500" },
      { familyName: "Rao Family", parentUserId: userRows[14].id, fatherName: "Sanjay Rao", motherName: "Lakshmi Rao", phone: "9988776607", email: "parent7@email.com", address: "34, Civil Lines", walletBalance: "0" },
      { familyName: "Mishra Family", parentUserId: userRows[15].id, fatherName: "Ashok Mishra", motherName: "Meena Mishra", phone: "9988776608", email: "parent8@email.com", address: "67, Model Town", walletBalance: "6000" },
    ]).returning();

    // Classes
    const classRows = await db.insert(classes).values([
      { name: "Class 1", section: "A", teacherId: userRows[2].id, roomNo: "101", capacity: 35 },
      { name: "Class 2", section: "A", teacherId: userRows[3].id, roomNo: "102", capacity: 35 },
      { name: "Class 3", section: "A", teacherId: userRows[4].id, roomNo: "103", capacity: 40 },
      { name: "Class 4", section: "A", teacherId: userRows[5].id, roomNo: "104", capacity: 40 },
      { name: "Class 5", section: "A", teacherId: userRows[6].id, roomNo: "105", capacity: 40 },
      { name: "Class 5", section: "B", teacherId: userRows[7].id, roomNo: "106", capacity: 40 },
    ]).returning();

    // Students - some families have siblings
    const studentNames = [
      { name: "Arjun Agarwal", familyIdx: 0, classIdx: 2, gender: "male", roll: "301" },
      { name: "Priya Agarwal", familyIdx: 0, classIdx: 0, gender: "female", roll: "105", sibDisc: "10" },
      { name: "Rahul Tiwari", familyIdx: 1, classIdx: 3, gender: "male", roll: "401" },
      { name: "Sneha Tiwari", familyIdx: 1, classIdx: 1, gender: "female", roll: "202", sibDisc: "10" },
      { name: "Vikash Saxena", familyIdx: 2, classIdx: 4, gender: "male", roll: "501" },
      { name: "Rohan Chaudhary", familyIdx: 3, classIdx: 2, gender: "male", roll: "302" },
      { name: "Anjali Chaudhary", familyIdx: 3, classIdx: 0, gender: "female", roll: "106", sibDisc: "10" },
      { name: "Karan Chaudhary", familyIdx: 3, classIdx: 4, gender: "male", roll: "502", sibDisc: "15" },
      { name: "Neha Mehta", familyIdx: 4, classIdx: 1, gender: "female", roll: "203" },
      { name: "Aditya Pandey", familyIdx: 5, classIdx: 3, gender: "male", roll: "402" },
      { name: "Sakshi Pandey", familyIdx: 5, classIdx: 1, gender: "female", roll: "204", sibDisc: "10" },
      { name: "Divya Rao", familyIdx: 6, classIdx: 5, gender: "female", roll: "503" },
      { name: "Manish Mishra", familyIdx: 7, classIdx: 4, gender: "male", roll: "504" },
      { name: "Pooja Mishra", familyIdx: 7, classIdx: 2, gender: "female", roll: "303", sibDisc: "10" },
      { name: "Nikhil Agarwal", familyIdx: 0, classIdx: 4, gender: "male", roll: "505", sibDisc: "15" },
      { name: "Ravi Mehta", familyIdx: 4, classIdx: 3, gender: "male", roll: "403", sibDisc: "10" },
      { name: "Sonia Pandey", familyIdx: 5, classIdx: 5, gender: "female", roll: "506", sibDisc: "15" },
      { name: "Amit Rao", familyIdx: 6, classIdx: 2, gender: "male", roll: "304", sibDisc: "10" },
      { name: "Kavya Mishra", familyIdx: 7, classIdx: 0, gender: "female", roll: "107", sibDisc: "15" },
      { name: "Tarun Saxena", familyIdx: 2, classIdx: 1, gender: "male", roll: "205", sibDisc: "10" },
    ];

    const studentRows = await db.insert(students).values(
      studentNames.map(s => ({
        name: s.name,
        familyId: familyRows[s.familyIdx].id,
        classId: classRows[s.classIdx].id,
        rollNo: s.roll,
        gender: s.gender,
        dob: `200${Math.floor(Math.random() * 9) + 8}-0${Math.floor(Math.random() * 9) + 1}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, "0")}`,
        admissionDate: "2024-04-01",
        siblingDiscount: s.sibDisc || "0",
        status: "active",
      }))
    ).returning();

    // Staff
    await db.insert(staff).values([
      { userId: userRows[2].id, name: "Anil Verma", role: "Teacher", subject: "Mathematics", salary: "45000", joiningDate: "2020-06-15", phone: "9876543212", email: "math@school.com", qualification: "M.Sc Mathematics" },
      { userId: userRows[3].id, name: "Sunita Devi", role: "Teacher", subject: "English", salary: "42000", joiningDate: "2019-04-01", phone: "9876543213", email: "english@school.com", qualification: "M.A English" },
      { userId: userRows[4].id, name: "Dr. Ramesh Gupta", role: "Senior Teacher", subject: "Science", salary: "55000", joiningDate: "2018-07-20", phone: "9876543214", email: "science@school.com", qualification: "Ph.D Physics" },
      { userId: userRows[5].id, name: "Meera Joshi", role: "Teacher", subject: "Hindi", salary: "40000", joiningDate: "2021-03-10", phone: "9876543215", email: "hindi@school.com", qualification: "M.A Hindi" },
      { userId: userRows[6].id, name: "Vikram Singh", role: "Sports Teacher", subject: "Physical Education", salary: "38000", joiningDate: "2022-01-15", phone: "9876543216", email: "sports@school.com", qualification: "B.P.Ed" },
      { userId: userRows[7].id, name: "Neha Patel", role: "Teacher", subject: "Computer Science", salary: "48000", joiningDate: "2021-08-01", phone: "9876543217", email: "computer@school.com", qualification: "M.Tech CS", loanBalance: "25000" },
      { userId: userRows[16].id, name: "Ramesh Clerk", role: "Office Clerk", subject: null, salary: "22000", joiningDate: "2017-01-05", phone: "9876543218", email: "clerk@school.com", qualification: "B.Com" },
      { userId: userRows[17].id, name: "Shyam Lal", role: "Peon", subject: null, salary: "15000", joiningDate: "2016-03-01", phone: "9876543219", email: "peon@school.com", qualification: "10th Pass", loanBalance: "10000" },
    ]);

    // Fees - generate for all students
    const feeTypes = ["Tuition Fee", "Exam Fee", "Lab Fee", "Sports Fee", "Library Fee"];
    const months = ["April 2025", "May 2025", "June 2025", "July 2025", "August 2025"];
    const feeValues: { studentId: number; type: string; amount: string; discount: string; netAmount: string; dueDate: string; paidDate: string | null; status: "paid" | "pending" | "overdue" | "partial"; receiptNo: string | null; month: string }[] = [];
    let receiptCounter = 1000;

    for (const s of studentRows) {
      for (let mi = 0; mi < months.length; mi++) {
        const baseAmount = 5000;
        const disc = Number(s.siblingDiscount || 0);
        const discAmt = (baseAmount * disc) / 100;
        const net = baseAmount - discAmt;
        const isPaid = mi < 3 ? true : mi === 3 ? Math.random() > 0.4 : false;
        const isOverdue = mi === 3 && !isPaid;
        feeValues.push({
          studentId: s.id,
          type: "Tuition Fee",
          amount: String(baseAmount),
          discount: String(discAmt),
          netAmount: String(net),
          dueDate: `2025-0${mi + 4}-10`,
          paidDate: isPaid ? `2025-0${mi + 4}-0${Math.floor(Math.random() * 9) + 1}` : null,
          status: isPaid ? "paid" : isOverdue ? "overdue" : "pending",
          receiptNo: isPaid ? `RCP-${++receiptCounter}` : null,
          month: months[mi],
        });
      }
    }
    await db.insert(fees).values(feeValues);

    // Attendance - last 10 days
    const attValues: { studentId: number; date: string; status: "present" | "absent" | "late" | "leave" }[] = [];
    const today = new Date();
    for (const s of studentRows) {
      for (let d = 0; d < 10; d++) {
        const dt = new Date(today);
        dt.setDate(dt.getDate() - d);
        if (dt.getDay() === 0) continue;
        const rand = Math.random();
        attValues.push({
          studentId: s.id,
          date: dt.toISOString().split("T")[0],
          status: rand > 0.15 ? "present" : rand > 0.08 ? "late" : rand > 0.03 ? "absent" : "leave",
        });
      }
    }
    await db.insert(attendance).values(attValues);

    // Exams
    const examRows = await db.insert(exams).values([
      { name: "Unit Test 1", classId: classRows[0].id, subject: "Mathematics", date: "2025-05-15", totalMarks: 50, term: "Term 1" },
      { name: "Unit Test 1", classId: classRows[0].id, subject: "English", date: "2025-05-16", totalMarks: 50, term: "Term 1" },
      { name: "Unit Test 1", classId: classRows[1].id, subject: "Mathematics", date: "2025-05-15", totalMarks: 50, term: "Term 1" },
      { name: "Unit Test 1", classId: classRows[2].id, subject: "Science", date: "2025-05-17", totalMarks: 50, term: "Term 1" },
      { name: "Mid Term", classId: classRows[2].id, subject: "Mathematics", date: "2025-07-10", totalMarks: 100, term: "Term 1" },
      { name: "Mid Term", classId: classRows[3].id, subject: "Hindi", date: "2025-07-11", totalMarks: 100, term: "Term 1" },
      { name: "Mid Term", classId: classRows[4].id, subject: "Science", date: "2025-07-12", totalMarks: 100, term: "Term 1" },
    ]).returning();

    // Exam Results
    const resultValues: { examId: number; studentId: number; marksObtained: number; grade: string }[] = [];
    for (const ex of examRows) {
      const classStudents = studentRows.filter(s => s.classId === ex.classId);
      for (const s of classStudents) {
        const marks = Math.floor(Math.random() * (ex.totalMarks * 0.5)) + Math.floor(ex.totalMarks * 0.4);
        const pct = (marks / ex.totalMarks) * 100;
        const grade = pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B+" : pct >= 60 ? "B" : pct >= 50 ? "C" : "D";
        resultValues.push({ examId: ex.id, studentId: s.id, marksObtained: marks, grade });
      }
    }
    if (resultValues.length > 0) await db.insert(examResults).values(resultValues);

    // Diary Entries
    await db.insert(diaryEntries).values([
      { classId: classRows[0].id, teacherId: userRows[2].id, date: today.toISOString().split("T")[0], subject: "Mathematics", homework: "Complete exercise 5.2, problems 1-10. Practice multiplication tables of 7 and 8.", sentViaWhatsapp: true },
      { classId: classRows[0].id, teacherId: userRows[3].id, date: today.toISOString().split("T")[0], subject: "English", homework: "Read chapter 3 'The Little Prince' and write a summary in 100 words.", sentViaWhatsapp: true },
      { classId: classRows[1].id, teacherId: userRows[3].id, date: today.toISOString().split("T")[0], subject: "English", homework: "Learn spellings of Unit 4. Write each word 5 times.", sentViaWhatsapp: false },
      { classId: classRows[2].id, teacherId: userRows[4].id, date: today.toISOString().split("T")[0], subject: "Science", homework: "Draw and label the parts of a flower. Prepare for quiz on Chapter 6.", sentViaWhatsapp: true },
      { classId: classRows[3].id, teacherId: userRows[5].id, date: new Date(today.getTime() - 86400000).toISOString().split("T")[0], subject: "Hindi", homework: "पाठ 8 के प्रश्न-उत्तर लिखें। व्याकरण अभ्यास पृष्ठ 45-46 पूरा करें।", sentViaWhatsapp: true },
      { classId: classRows[4].id, teacherId: userRows[7].id, date: today.toISOString().split("T")[0], subject: "Computer Science", homework: "Create a simple HTML page with heading, paragraph, and an image tag.", remarks: "Bring laptop tomorrow for lab session", sentViaWhatsapp: false },
    ]);

    // Chat Messages
    await db.insert(chatMessages).values([
      { senderId: userRows[8].id, receiverId: userRows[2].id, message: "Good morning sir, I wanted to discuss Arjun's progress in Mathematics.", read: true },
      { senderId: userRows[2].id, receiverId: userRows[8].id, message: "Good morning! Arjun is doing well. He scored 42/50 in the last unit test. He needs to practice more word problems.", read: true },
      { senderId: userRows[8].id, receiverId: userRows[2].id, message: "Thank you sir. I will ensure he practices daily. Any specific book you recommend?", read: true },
      { senderId: userRows[2].id, receiverId: userRows[8].id, message: "RS Aggarwal is good for practice. Also, I'm starting extra classes from next week for competitive prep.", read: false },
      { senderId: userRows[9].id, receiverId: userRows[3].id, message: "Ma'am, Sneha will be absent tomorrow due to a family function.", read: true },
      { senderId: userRows[3].id, receiverId: userRows[9].id, message: "Noted. Please ensure she completes the pending assignments by Monday.", read: true },
      { senderId: userRows[10].id, receiverId: userRows[4].id, message: "Sir, can you share the science project guidelines for this term?", read: false },
      { senderId: userRows[11].id, receiverId: userRows[2].id, message: "Sir, Rohan mentioned there's a math olympiad coming up. How can we register?", read: false },
    ]);

    // Transactions
    const txnValues: { type: "income" | "expense"; category: string; amount: string; description: string; date: string }[] = [];
    for (let m = 4; m <= 8; m++) {
      const paidStudents = studentRows.length * (m < 7 ? 1 : m === 7 ? 0.6 : 0);
      txnValues.push({
        type: "income",
        category: "Tuition Fees",
        amount: String(Math.round(paidStudents * 4800)),
        description: `Fee collection for ${months[m - 4]}`,
        date: `2025-0${m}-15`,
      });
    }
    txnValues.push(
      { type: "expense", category: "Salaries", amount: "305000", description: "Staff salaries - April 2025", date: "2025-04-30" },
      { type: "expense", category: "Salaries", amount: "305000", description: "Staff salaries - May 2025", date: "2025-05-31" },
      { type: "expense", category: "Salaries", amount: "305000", description: "Staff salaries - June 2025", date: "2025-06-30" },
      { type: "expense", category: "Salaries", amount: "305000", description: "Staff salaries - July 2025", date: "2025-07-31" },
      { type: "expense", category: "Utilities", amount: "25000", description: "Electricity bill - Q1", date: "2025-06-15" },
      { type: "expense", category: "Utilities", amount: "8000", description: "Water charges - Q1", date: "2025-06-15" },
      { type: "expense", category: "Maintenance", amount: "35000", description: "Building maintenance & repairs", date: "2025-05-20" },
      { type: "expense", category: "Supplies", amount: "18000", description: "Stationery and lab supplies", date: "2025-04-10" },
      { type: "income", category: "Admission Fees", amount: "120000", description: "New admissions - 2025-26", date: "2025-04-05" },
      { type: "income", category: "Transport Fees", amount: "85000", description: "Transport fee collection Q1", date: "2025-04-20" },
      { type: "expense", category: "Transport", amount: "45000", description: "Bus diesel & maintenance", date: "2025-05-25" },
      { type: "income", category: "Events", amount: "30000", description: "Annual day sponsorships", date: "2025-07-15" },
    );
    await db.insert(transactions).values(txnValues);

    // Salary Payments
    const staffRows = await db.select().from(staff);
    const salaryValues: { staffId: number; month: string; year: number; amount: string; deductions: string; netAmount: string; paidDate: string; status: string }[] = [];
    for (const s of staffRows) {
      for (let m = 4; m <= 7; m++) {
        const ded = Math.floor(Math.random() * 2000);
        salaryValues.push({
          staffId: s.id,
          month: ["", "", "", "", "April", "May", "June", "July"][m],
          year: 2025,
          amount: String(s.salary),
          deductions: String(ded),
          netAmount: String(Number(s.salary) - ded),
          paidDate: `2025-0${m}-28`,
          status: "paid",
        });
      }
    }
    await db.insert(salaryPayments).values(salaryValues);

    // Activity Logs
    await db.insert(activityLogs).values([
      { userId: userRows[0].id, userName: "Rajesh Kumar", action: "login", entity: "auth", details: "Owner logged in", createdAt: new Date(Date.now() - 3600000) },
      { userId: userRows[0].id, userName: "Rajesh Kumar", action: "view", entity: "dashboard", details: "Viewed financial dashboard", createdAt: new Date(Date.now() - 3500000) },
      { userId: userRows[1].id, userName: "Priya Sharma", action: "create", entity: "student", entityId: studentRows[0].id, details: "Added new student: Arjun Agarwal", createdAt: new Date(Date.now() - 86400000) },
      { userId: userRows[1].id, userName: "Priya Sharma", action: "update", entity: "fee", details: "Marked fee as paid for Arjun Agarwal - April 2025", createdAt: new Date(Date.now() - 80000000) },
      { userId: userRows[2].id, userName: "Anil Verma", action: "create", entity: "diary", details: "Created diary entry for Class 1A - Mathematics", createdAt: new Date(Date.now() - 7200000) },
      { userId: userRows[2].id, userName: "Anil Verma", action: "update", entity: "attendance", details: "Marked attendance for Class 1A", createdAt: new Date(Date.now() - 5400000) },
      { userId: userRows[0].id, userName: "Rajesh Kumar", action: "create", entity: "transaction", details: "Recorded salary payment - April 2025", createdAt: new Date(Date.now() - 172800000) },
      { userId: userRows[3].id, userName: "Sunita Devi", action: "create", entity: "exam_result", details: "Uploaded Unit Test 1 results for Class 1A English", createdAt: new Date(Date.now() - 100000000) },
      { userId: userRows[8].id, userName: "Suresh Agarwal", action: "login", entity: "auth", details: "Parent portal login", createdAt: new Date(Date.now() - 50000000) },
      { userId: userRows[8].id, userName: "Suresh Agarwal", action: "view", entity: "fee", details: "Viewed fee details for Arjun Agarwal", createdAt: new Date(Date.now() - 49000000) },
    ]);

    // Staff Attendance
    const staffAttValues: { staffId: number; date: string; status: "present" | "absent" | "late" | "leave" }[] = [];
    for (const s of staffRows) {
      for (let d = 0; d < 10; d++) {
        const dt = new Date(today);
        dt.setDate(dt.getDate() - d);
        if (dt.getDay() === 0) continue;
        const rand = Math.random();
        staffAttValues.push({
          staffId: s.id,
          date: dt.toISOString().split("T")[0],
          status: rand > 0.1 ? "present" : rand > 0.05 ? "late" : "absent",
        });
      }
    }
    await db.insert(staffAttendance).values(staffAttValues);

    return NextResponse.json({ success: true, counts: { users: userRows.length, families: familyRows.length, students: studentRows.length, classes: classRows.length } });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Seed failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

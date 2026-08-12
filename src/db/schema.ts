import { pgTable, serial, varchar, text, integer, decimal, date, timestamp, boolean, pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["owner", "admin", "teacher", "staff", "parent", "student"]);
export const feeStatusEnum = pgEnum("fee_status", ["paid", "pending", "overdue", "partial"]);
export const attendanceStatusEnum = pgEnum("attendance_status", ["present", "absent", "late", "leave"]);
export const txnTypeEnum = pgEnum("txn_type", ["income", "expense"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: userRoleEnum("role").notNull().default("parent"),
  phone: varchar("phone", { length: 20 }),
  avatar: varchar("avatar", { length: 500 }),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const families = pgTable("families", {
  id: serial("id").primaryKey(),
  familyName: varchar("family_name", { length: 255 }).notNull(),
  parentUserId: integer("parent_user_id").references(() => users.id),
  fatherName: varchar("father_name", { length: 255 }),
  motherName: varchar("mother_name", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  address: text("address"),
  walletBalance: decimal("wallet_balance", { precision: 10, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  section: varchar("section", { length: 10 }).notNull().default("A"),
  teacherId: integer("teacher_id").references(() => users.id),
  roomNo: varchar("room_no", { length: 20 }),
  capacity: integer("capacity").default(40),
});

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  familyId: integer("family_id").references(() => families.id),
  classId: integer("class_id").references(() => classes.id),
  rollNo: varchar("roll_no", { length: 20 }),
  gender: varchar("gender", { length: 10 }),
  dob: date("dob"),
  admissionDate: date("admission_date"),
  siblingDiscount: decimal("sibling_discount", { precision: 5, scale: 2 }).default("0"),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  userId: integer("user_id").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const staff = pgTable("staff", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 100 }).notNull(),
  subject: varchar("subject", { length: 100 }),
  qualification: varchar("qualification", { length: 255 }),
  salary: decimal("salary", { precision: 10, scale: 2 }).notNull().default("0"),
  joiningDate: date("joining_date"),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  loanBalance: decimal("loan_balance", { precision: 10, scale: 2 }).default("0"),
  status: varchar("status", { length: 20 }).notNull().default("active"),
});

export const fees = pgTable("fees", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => students.id),
  type: varchar("type", { length: 100 }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  discount: decimal("discount", { precision: 10, scale: 2 }).default("0"),
  netAmount: decimal("net_amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: date("due_date").notNull(),
  paidDate: date("paid_date"),
  status: feeStatusEnum("status").notNull().default("pending"),
  receiptNo: varchar("receipt_no", { length: 50 }),
  month: varchar("month", { length: 20 }),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => students.id),
  date: date("date").notNull(),
  status: attendanceStatusEnum("status").notNull().default("present"),
  remarks: text("remarks"),
});

export const staffAttendance = pgTable("staff_attendance", {
  id: serial("id").primaryKey(),
  staffId: integer("staff_id").references(() => staff.id),
  date: date("date").notNull(),
  status: attendanceStatusEnum("status").notNull().default("present"),
  remarks: text("remarks"),
});

export const exams = pgTable("exams", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  classId: integer("class_id").references(() => classes.id),
  subject: varchar("subject", { length: 100 }).notNull(),
  date: date("date"),
  totalMarks: integer("total_marks").notNull().default(100),
  term: varchar("term", { length: 50 }),
});

export const examResults = pgTable("exam_results", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").references(() => exams.id),
  studentId: integer("student_id").references(() => students.id),
  marksObtained: integer("marks_obtained"),
  grade: varchar("grade", { length: 5 }),
  remarks: text("remarks"),
});

export const diaryEntries = pgTable("diary_entries", {
  id: serial("id").primaryKey(),
  classId: integer("class_id").references(() => classes.id),
  teacherId: integer("teacher_id").references(() => users.id),
  date: date("date").notNull(),
  subject: varchar("subject", { length: 100 }),
  homework: text("homework"),
  remarks: text("remarks"),
  sentViaWhatsapp: boolean("sent_via_whatsapp").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").references(() => users.id),
  receiverId: integer("receiver_id").references(() => users.id),
  message: text("message").notNull(),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  type: txnTypeEnum("type").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  date: date("date").notNull(),
  referenceId: varchar("reference_id", { length: 100 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const salaryPayments = pgTable("salary_payments", {
  id: serial("id").primaryKey(),
  staffId: integer("staff_id").references(() => staff.id),
  month: varchar("month", { length: 20 }).notNull(),
  year: integer("year").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  deductions: decimal("deductions", { precision: 10, scale: 2 }).default("0"),
  netAmount: decimal("net_amount", { precision: 10, scale: 2 }).notNull(),
  paidDate: date("paid_date"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
});

export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  userName: varchar("user_name", { length: 255 }),
  action: varchar("action", { length: 100 }).notNull(),
  entity: varchar("entity", { length: 100 }),
  entityId: integer("entity_id"),
  details: text("details"),
  ipAddress: varchar("ip_address", { length: 50 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

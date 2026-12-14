
import TeacherManagement from "./TeacherManagement";
import StudentManagement from "./StudentManagement";
import AttendanceManagement from "./AttendanceManagement";
import ClassesManagement from "./ClassesManagement";
import FeesManagement from "./FeesManagement";
import ExaminationManagement from "./ExaminationManagement";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  ClipboardCheck,
  Wallet,
  CalendarDays,
  BookOpen,
  FileText,
  Settings,
  LogOut,
  Bell,
  Plus,
  ArrowUpRight,
  TrendingUp,
  Menu,
  X,
} from "lucide-react";
import "./App.css";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Students", icon: Users },
  { name: "Teachers", icon: GraduationCap },
  { name: "Attendance", icon: ClipboardCheck },
  { name: "Fees", icon: Wallet },
  { name: "Classes", icon: BookOpen },
  { name: "Timetable", icon: CalendarDays },
  { name: "Examinations", icon: FileText },
  { name: "School Calendar", icon: CalendarDays },
  { name: "Settings", icon: Settings },
];

const readStorage = (key, fallback) => {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return data ?? fallback;
  } catch {
    return fallback;
  }
};

const getToday = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
};

const money = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function Login({ onLogin }) {
  const [role, setRole] = useState("Admin");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="brand-section">
          <div className="brand-logo">S</div>
          <h1>Schoolzone</h1>
          <p>Smart School Management System</p>

          <div className="welcome-text">
            <h2>Education meets<br />Innovation.</h2>
            <p>
              Manage your school smarter. Everything you need, all in one place.
            </p>
          </div>

          <div className="brand-footer">
            © 2026 Schoolzone. All rights reserved.
          </div>
        </div>

        <div className="form-section">
          <div className="form-content">
            <span className="welcome-label">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p className="subtitle">
              Please enter your details to continue.
            </p>

            <label>Login as</label>
            <div className="role-options">
              {["Admin", "Teacher", "Student", "Parent"].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={role === item ? "role active" : "role"}
                  onClick={() => setRole(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setError("");
                onLogin(role, email.trim(), password, setError);
              }}
            >
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label htmlFor="password">Password</label>
              <div className="password-field">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <button className="login-button" type="submit">
                Sign In as {role}
              </button>
            </form>

            {error && (
              <p className="help-text" style={{ color: "#d34d4d" }}>
                {error}
              </p>
            )}

            <p className="help-text">
              Admin demo login is enabled. Other roles will be configured
              when their accounts are added.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ onLogout, currentUser }) {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Read the latest saved records from localStorage.
  const students = readStorage("schoolzone_students", []);
  const teachers = readStorage("schoolzone_teachers", []);

  const attendanceRecords = readStorage("schoolzone_attendance", {});
  const payments = readStorage("schoolzone_fee_payments", []);

  const today = getToday();
  const currentMonth = today.slice(0, 7);

  // Today's attendance across all classes and sections.
  const todayRecords = Object.entries(attendanceRecords)
    .filter(([key]) => key.startsWith(`${today}__`))
    .map(([, values]) => values)
    .filter(Boolean);

  const todayAttendance = todayRecords.reduce(
    (combined, record) => ({ ...combined, ...record }),
    {}
  );

  const present = Object.values(todayAttendance)
    .filter((status) => status === "Present").length;

  const late = Object.values(todayAttendance)
    .filter((status) => status === "Late").length;

  const absent = Object.values(todayAttendance)
    .filter((status) => status === "Absent").length;

  const leave = Object.values(todayAttendance)
    .filter((status) => status === "Leave").length;

  const presentTotal = present + late;
  const markedTotal = presentTotal + absent + leave;

  const attendancePercentage = markedTotal
    ? Math.round((presentTotal / markedTotal) * 100)
    : 0;

  // Actual fee payments recorded for the current month.
  const monthlyPayments = payments.filter(
    (payment) => payment.month === currentMonth
  );

  const monthlyCollection = monthlyPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  // Latest added student records.
  // The current Student Management module does not store admission dates.
  const recentStudents = [...students].reverse().slice(0, 4);


  const formattedToday = new Date(`${today}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }
  );


  const stats = [

    {
      title: "Total Students",
      value: students.length.toLocaleString("en-IN"),
      change: "Registered students",
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Teachers",
      value: teachers.length.toLocaleString("en-IN"),
      change: "Registered teachers",
      icon: GraduationCap,
      color: "purple",
    },
    {
      title: "Present Today",
      value: presentTotal.toLocaleString("en-IN"),
      change: `${attendancePercentage}% of marked attendance`,
      icon: ClipboardCheck,
      color: "green",
    },
    {
      title: "Fees Collected",
      value: money(monthlyCollection),
      change: "This month",
      icon: Wallet,
      color: "orange",
    },
  ];

  return (
    <div className="dashboard-layout">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-logo small-logo">S</div>
          <div>
            <h2>Schoolzone</h2>
            <span>MANAGEMENT SYSTEM</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-heading">MAIN MENU</div>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "nav-active" : ""
                  }`}
                onClick={() => {
                  setActivePage(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <button className="logout-button" onClick={onLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            Schoolzone <span>/</span> {activePage}
          </div>

          <div className="topbar-right">
            <button
              className="notification-button"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <span />
            </button>

            <div className="admin-profile">
              <div className="avatar">A</div>
              <div>
                <strong>{currentUser?.email || "Administrator"}</strong>
                <small>{currentUser?.role || "School Admin"}</small>
              </div>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {activePage === "Dashboard" ? (
            <>
              <div className="page-heading">
                <div>
                  <span className="welcome-label">OVERVIEW</span>
                  <h1>Welcome back, Admin! 👋</h1>
                  <p>
                    Here's what's happening in your school today.
                  </p>
                </div>

                <button className="date-button">
                  <CalendarDays size={17} />
                  {formattedToday}
                </button>
              </div>

              <section className="stats-grid">
                {stats.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div className="stat-card" key={item.title}>
                      <div className={`stat-icon ${item.color}`}>
                        <Icon size={23} />
                      </div>
                      <p>{item.title}</p>
                      <h2>{item.value}</h2>
                      <span>{item.change}</span>
                    </div>
                  );
                })}
              </section>

              <section className="dashboard-grid">
                <div className="panel attendance-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Attendance Overview</h3>
                      <p>Today's saved student attendance</p>
                    </div>
                    <button className="more-button">Today</button>
                  </div>

                  <div className="attendance-summary">
                    <div className="attendance-circle">
                      <strong>{attendancePercentage}%</strong>
                      <span>Present</span>
                    </div>

                    <div className="attendance-details">
                      <div>
                        <span className="dot present-dot" />
                        Present <strong>{presentTotal}</strong>
                      </div>
                      <div>
                        <span className="dot absent-dot" />
                        Absent <strong>{absent}</strong>
                      </div>
                      <div>
                        <span className="dot leave-dot" />
                        On leave <strong>{leave}</strong>
                      </div>
                    </div>
                  </div>

                  <p className="fee-caption">
                    Late students included in Present: {late}
                  </p>
                </div>

                <div className="panel fee-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Fee Collection</h3>
                      <p>Actual payments this month</p>
                    </div>
                    <Wallet size={21} />
                  </div>

                  <h2>{money(monthlyCollection)}</h2>

                  <span className="fee-caption">
                    <TrendingUp size={16} />
                    {monthlyPayments.length} payment(s) recorded
                  </span>

                  <div className="fee-progress">
                    <div
                      style={{
                        width: `${Math.min(
                          monthlyPayments.length ? 100 : 0,
                          100
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="fee-labels">
                    <span>Collected: {money(monthlyCollection)}</span>
                    <span>Current month</span>
                  </div>
                </div>
              </section>

              <section className="panel students-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Recent Admissions</h3>
                    <p>Latest added student records</p>
                  </div>

                  <button
                    className="add-button"
                    onClick={() => setActivePage("Students")}
                  >
                    <Plus size={17} /> Add Student
                  </button>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Student ID</th>
                        <th>Class</th>
                        <th>Admission Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentStudents.map((student) => (
                        <tr key={student.id}>
                          <td>
                            <strong>{student.name}</strong>
                          </td>
                          <td>{student.id}</td>
                          <td>
                            {student.className || "—"} -{" "}
                            {student.section || "—"}
                          </td>
                          <td>Not recorded</td>
                          <td>
                            <span className="status-active">Active</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {recentStudents.length === 0 && (
                    <div className="student-empty">
                      <Users size={35} />
                      <h3>No students registered yet</h3>
                      <p>
                        Add students in Student Management to see them here.
                      </p>
                    </div>
                  )}
                </div>

                <button
                  className="view-all"
                  onClick={() => setActivePage("Students")}
                >
                  View all students <ArrowUpRight size={16} />
                </button>
              </section>

              <footer className="dashboard-footer">
                Schoolzone © 2026 · School Management System
              </footer>
            </>
          ) : activePage === "Students" ? (
            <StudentManagement />
          ) : activePage === "Teachers" ? (
            <TeacherManagement />
          ) : activePage === "Attendance" ? (
            <AttendanceManagement currentUser={currentUser} />
          ) : activePage === "Fees" ? (
            <FeesManagement />
          ) : activePage === "Classes" ? (
            <ClassesManagement />
          ) : activePage === "Examinations" ? (
            <ExaminationManagement />
          ) : (
            <section className="panel coming-soon">
              <div className="stat-icon blue">
                <BookOpen size={26} />
              </div>
              <h2>{activePage}</h2>
              <p>
                This module is planned for the next development stage.
              </p>
              <button
                className="add-button"
                onClick={() => setActivePage("Dashboard")}
              >
                Back to Dashboard
              </button>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  // Demo-only credentials. Do not use hardcoded credentials in production.
  const handleLogin = (role, email, password, setError) => {
    if (role !== "Admin") {
      setError(
        "This role is not configured yet. Please sign in as Admin for now."
      );
      return;
    }

    const isValidAdmin =
      email.toLowerCase() === "mysad01012001@gmail.com" &&
      password === "45345";

    if (!isValidAdmin) {
      setError("Incorrect Admin email or password.");
      return;
    }

    setCurrentUser({ role: "Admin", email });
  };

  return currentUser ? (
    <Dashboard
      currentUser={currentUser}
      onLogout={() => setCurrentUser(null)}
    />
  ) : (
    <Login onLogin={handleLogin} />
  );
}

export default App;

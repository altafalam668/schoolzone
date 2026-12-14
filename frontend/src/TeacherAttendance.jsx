import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle, Clock, GraduationCap, Save, Search, Users } from "lucide-react";
import "./TeacherAttendance.css";

const STORAGE_KEY = "schoolzone_teacher_attendance";
const STATUSES = ["Present", "Absent", "Late", "Leave", "Half Day"];

const getToday = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

const readStorage = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

export default function TeacherAttendance({ currentUser }) {
  const isAdmin = currentUser?.role === "Admin";
  const [teachers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("schoolzone_teachers")) || [];
    } catch {
      return [];
    }
  });
  const [records, setRecords] = useState(readStorage);
  const [date, setDate] = useState(getToday());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [attendance, setAttendance] = useState({});
  const [saved, setSaved] = useState(false);

  // Teachers can only see the profile associated with their signed-in email.
  const visibleTeachers = useMemo(() => {
    if (isAdmin) return teachers;
    const email = currentUser?.email?.toLowerCase();
    return teachers.filter(t => t.email?.toLowerCase() === email);
  }, [teachers, isAdmin, currentUser?.email]);

  useEffect(() => {
    const dayRecords = records[date] || {};
    const initial = {};
    visibleTeachers.forEach(teacher => {
      initial[teacher.id] = dayRecords[teacher.id] || {
        status: "Present",
        checkIn: "",
        checkOut: "",
      };
    });
    setAttendance(initial);
    setSaved(Boolean(records[date]));
  }, [date, records, visibleTeachers]);

  const updateRecord = (teacherId, field, value) => {
    if (!isAdmin) return;
    setAttendance(previous => ({
      ...previous,
      [teacherId]: { ...(previous[teacherId] || {}), [field]: value },
    }));
    setSaved(false);
  };

  const saveAttendance = () => {
    if (!isAdmin) return;
    const updated = { ...records, [date]: attendance };
    setRecords(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setSaved(true);
    alert("Teacher attendance saved successfully!");
  };

  const filteredTeachers = visibleTeachers.filter(teacher => {
    const query = search.toLowerCase();
    const matchesSearch =
      teacher.name?.toLowerCase().includes(query) ||
      String(teacher.id).toLowerCase().includes(query) ||
      teacher.subject?.toLowerCase().includes(query);
    const matchesStatus = statusFilter === "All" || attendance[teacher.id]?.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const counts = STATUSES.reduce((result, status) => {
    result[status] = visibleTeachers.filter(t => attendance[t.id]?.status === status).length;
    return result;
  }, {});

  const monthlyPercentage = teacherId => {
    const month = date.slice(0, 7);
    let total = 0;
    let attended = 0;
    Object.entries(records).forEach(([recordDate, day]) => {
      if (recordDate.startsWith(month) && day?.[teacherId]) {
        const status = day[teacherId].status;
        if (status !== "Leave") {
          total += 1;
          if (["Present", "Late", "Half Day"].includes(status)) attended += 1;
        }
      }
    });
    return total ? Math.round((attended / total) * 100) : 0;
  };

  return (
    <div className="teacher-attendance-page">
      <div className="teacher-attendance-heading">
        <div>
          <span className="teacher-attendance-eyebrow">SCHOOL MANAGEMENT</span>
          <h1>Teacher Attendance</h1>
          <p>{isAdmin ? "Mark and manage daily staff attendance." : "View your own attendance record."}</p>
        </div>
        <div className="teacher-attendance-date-label"><CalendarDays size={17} /> {new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</div>
      </div>

      <div className="teacher-attendance-controls">
        <label>Attendance Date<input type="date" value={date} max={getToday()} onChange={e => setDate(e.target.value)} /></label>
        <label>Search Teacher<div className="teacher-attendance-search"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Name, ID or subject" /></div></label>
        <label>Filter Status<select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option>All</option>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></label>
      </div>

      <div className="teacher-attendance-stats">
        <div><Users size={20} /><span>Total Teachers</span><strong>{visibleTeachers.length}</strong></div>
        <div><CheckCircle size={20} /><span>Present</span><strong>{counts.Present || 0}</strong></div>
        <div><Clock size={20} /><span>Absent</span><strong>{counts.Absent || 0}</strong></div>
        <div><GraduationCap size={20} /><span>Late / Half Day</span><strong>{(counts.Late || 0) + (counts["Half Day"] || 0)}</strong></div>
      </div>

      <section className="teacher-attendance-panel">
        <div className="teacher-attendance-panel-heading">
          <div><h3>Daily Teacher Register</h3><p>{isAdmin ? "Only Admin can change or save these records." : "This page is view-only for teachers."}</p></div>
          {isAdmin && <button className="teacher-attendance-save" onClick={saveAttendance}><Save size={16} /> Save Attendance</button>}
        </div>
        <div className="teacher-attendance-table-wrap">
          <table className="teacher-attendance-table">
            <thead><tr><th>Teacher</th><th>Teacher ID</th><th>Subject</th><th>Status</th><th>Check In</th><th>Check Out</th><th>Monthly</th></tr></thead>
            <tbody>
              {filteredTeachers.map(teacher => {
                const item = attendance[teacher.id] || { status: "Present", checkIn: "", checkOut: "" };
                return <tr key={teacher.id}>
                  <td><strong>{teacher.name}</strong><small>{teacher.className} - {teacher.section}</small></td>
                  <td>{teacher.id}</td><td>{teacher.subject || "—"}</td>
                  <td>{isAdmin ? <select className={`teacher-status-select ${item.status?.toLowerCase().replace(" ", "-")}`} value={item.status || "Present"} onChange={e => updateRecord(teacher.id, "status", e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select> : <span className={`teacher-status-read ${item.status?.toLowerCase().replace(" ", "-")}`}>{item.status || "Not marked"}</span>}</td>
                  <td>{isAdmin ? <input className="teacher-time-input" type="time" value={item.checkIn || ""} onChange={e => updateRecord(teacher.id, "checkIn", e.target.value)} /> : item.checkIn || "—"}</td>
                  <td>{isAdmin ? <input className="teacher-time-input" type="time" value={item.checkOut || ""} onChange={e => updateRecord(teacher.id, "checkOut", e.target.value)} /> : item.checkOut || "—"}</td>
                  <td className="teacher-monthly-value">{monthlyPercentage(teacher.id)}%</td>
                </tr>;
              })}
            </tbody>
          </table>
          {filteredTeachers.length === 0 && <div className="teacher-attendance-empty"><GraduationCap size={38} /><h3>{visibleTeachers.length ? "No matching teachers" : isAdmin ? "No teachers registered" : "No teacher account linked"}</h3><p>{visibleTeachers.length ? "Try another search or status filter." : isAdmin ? "Add teachers in Teacher Management first." : "Ask the Admin to link your login email to your teacher profile."}</p></div>}
        </div>
        <div className="teacher-attendance-footer"><span>Showing {filteredTeachers.length} of {visibleTeachers.length} teachers</span>{saved && <span className="teacher-attendance-saved"><CheckCircle size={15} /> Saved</span>}</div>
      </section>
      <p className="teacher-attendance-note">Attendance data is stored separately from student attendance in this browser. This is a local prototype; real role security requires backend authentication.</p>
    </div>
  );
}

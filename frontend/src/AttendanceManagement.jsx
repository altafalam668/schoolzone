
import { useEffect, useState } from "react";
import {
  CalendarCheck,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  CalendarDays,
  Save,
  Search,
  RotateCcw,
} from "lucide-react";
import "./AttendanceManagement.css";
import TeacherAttendance from "./TeacherAttendance";

const ATTENDANCE_KEY = "schoolzone_attendance";

const getToday = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
};

const readStorage = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

function StudentAttendance() {
  const [students] = useState(() =>
    readStorage("schoolzone_students", [])
  );

  const [records, setRecords] = useState(() =>
    readStorage(ATTENDANCE_KEY, {})
  );

  const [date, setDate] = useState(getToday());
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [attendance, setAttendance] = useState({});
  const [saved, setSaved] = useState(false);

  const classes = [
    ...new Set(students.map(s => s.className).filter(Boolean)),
  ].sort();

  const sections = [
    ...new Set(
      students
        .filter(s => s.className === className)
        .map(s => s.section)
        .filter(Boolean)
    ),
  ].sort();

  const selectedStudents = students.filter(
    s => s.className === className && s.section === section
  );

  const recordKey = `${date}__${className}__${section}`;

  // Load saved attendance whenever selection changes.
  useEffect(() => {
    if (!className || !section || !date) {
      setAttendance({});
      return;
    }

    const savedRecord = records[recordKey] || {};

    const initialAttendance = {};

    selectedStudents.forEach(student => {
      initialAttendance[student.id] =
        savedRecord[student.id] || "Present";
    });

    setAttendance(initialAttendance);
    setSaved(Boolean(records[recordKey]));
    setSearch("");
    setStatusFilter("All");
  }, [recordKey, students.length]);

  // Update attendance status.
  const updateStatus = (studentId, status) => {
    setAttendance(previous => ({
      ...previous,
      [studentId]: status,
    }));
    setSaved(false);
  };

  // Mark every student present.
  const markAllPresent = () => {
    const updated = {};

    selectedStudents.forEach(student => {
      updated[student.id] = "Present";
    });

    setAttendance(updated);
    setSaved(false);
  };

  // Reset statuses to Present.
  const resetAttendance = () => {
    markAllPresent();
  };

  // Save attendance.
  const saveAttendance = () => {
    if (!selectedStudents.length) {
      alert("No students found in this class.");
      return;
    }

    const updatedRecords = {
      ...records,
      [recordKey]: attendance,
    };

    setRecords(updatedRecords);
    localStorage.setItem(
      ATTENDANCE_KEY,
      JSON.stringify(updatedRecords)
    );

    setSaved(true);
    alert("Attendance saved successfully!");
  };

  const present = selectedStudents.filter(
    s => attendance[s.id] === "Present"
  ).length;

  const absent = selectedStudents.filter(
    s => attendance[s.id] === "Absent"
  ).length;

  const late = selectedStudents.filter(
    s => attendance[s.id] === "Late"
  ).length;

  const leave = selectedStudents.filter(
    s => attendance[s.id] === "Leave"
  ).length;

  const marked = present + absent + late + leave;

  const percentage = marked
    ? Math.round(((present + late) / marked) * 100)
    : 0;

  const filteredStudents = selectedStudents.filter(student => {
    const query = search.toLowerCase();

    const matchesSearch =
      student.name.toLowerCase().includes(query) ||
      String(student.id).toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "All" ||
      attendance[student.id] === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate each student's attendance percentage for this month.
  const getMonthlyPercentage = studentId => {
    const currentMonth = date.slice(0, 7);
    let attended = 0;
    let total = 0;

    Object.entries(records).forEach(([key, values]) => {
      const [recordDate] = key.split("__");

      if (
        recordDate.startsWith(currentMonth) &&
        values &&
        values[studentId]
      ) {
        const status = values[studentId];

        if (status !== "Leave") {
          total++;
          if (status === "Present" || status === "Late") {
            attended++;
          }
        }
      }
    });

    if (attendance[studentId] && !saved) {
      // Include the current unsaved selection in the preview.
      const currentStatus = attendance[studentId];

      if (currentStatus !== "Leave") {
        total++;
        if (
          currentStatus === "Present" ||
          currentStatus === "Late"
        ) {
          attended++;
        }
      }
    }

    return total
      ? Math.round((attended / total) * 100)
      : 0;
  };

  const changeClass = value => {
    setClassName(value);
    setSection("");
    setAttendance({});
    setSaved(false);
  };

  return (
    <div className="attendance-page">

      {/* Heading */}
      <div className="attendance-heading">
        <div>
          <span className="attendance-eyebrow">
            SCHOOL MANAGEMENT
          </span>
          <h1>Attendance Management</h1>
          <p>Track and manage daily student attendance.</p>
        </div>

        <div className="attendance-date-label">
          <CalendarDays size={17} />
          {new Date(date + "T00:00:00").toLocaleDateString(
            "en-IN",
            {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }
          )}
        </div>
      </div>

      {/* Selection */}
      <div className="attendance-selection">
        <label>
          Attendance Date
          <input
            type="date"
            value={date}
            max={getToday()}
            onChange={e => {
              setDate(e.target.value);
              setSaved(false);
            }}
          />
        </label>

        <label>
          Select Class
          <select
            value={className}
            onChange={e => changeClass(e.target.value)}
          >
            <option value="">Choose class</option>
            {classes.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label>
          Select Section
          <select
            value={section}
            disabled={!className}
            onChange={e => {
              setSection(e.target.value);
              setSaved(false);
            }}
          >
            <option value="">Choose section</option>
            {sections.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Statistics */}
      <div className="attendance-stats">
        <div className="attendance-stat-card">
          <div className="attendance-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total Students</span>
            <h2>{selectedStudents.length}</h2>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Present</span>
            <h2>{present}</h2>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon red">
            <XCircle size={22} />
          </div>
          <div>
            <span>Absent</span>
            <h2>{absent}</h2>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Late</span>
            <h2>{late}</h2>
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="attendance-panel">

        <div className="attendance-toolbar">
          <div>
            <h3>Daily Attendance Register</h3>
            <p>
              {className && section
                ? `${className} - Section ${section}`
                : "Select class and section to load students."}
            </p>
          </div>

          <div className="attendance-toolbar-actions">
            <button
              className="attendance-secondary-btn"
              onClick={resetAttendance}
              disabled={!selectedStudents.length}
            >
              <RotateCcw size={15} />
              Reset
            </button>

            <button
              className="attendance-present-btn"
              onClick={markAllPresent}
              disabled={!selectedStudents.length}
            >
              <CheckCircle size={15} />
              All Present
            </button>
          </div>
        </div>

        <div className="attendance-filters">
          <div className="attendance-search">
            <Search size={16} />
            <input
              placeholder="Search student name or ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">All Students</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Late">Late</option>
            <option value="Leave">Leave</option>
          </select>
        </div>

        <div className="attendance-table-scroll">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Student ID</th>
                <th>Attendance Status</th>
                <th>Monthly Attendance</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map(student => (
                <tr key={student.id}>
                  <td>
                    <div className="attendance-student">
                      <div className="attendance-avatar">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <strong>{student.name}</strong>
                    </div>
                  </td>

                  <td>{student.id}</td>

                  <td>
                    <div className="attendance-status-buttons">
                      {["Present", "Absent", "Late", "Leave"].map(
                        status => (
                          <button
                            key={status}
                            className={`status-btn ${status.toLowerCase()} ${
                              attendance[student.id] === status
                                ? "active"
                                : ""
                            }`}
                            onClick={() =>
                              updateStatus(student.id, status)
                            }
                          >
                            {status}
                          </button>
                        )
                      )}
                    </div>
                  </td>

                  <td>
                    <span className="attendance-monthly">
                      {getMonthlyPercentage(student.id)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredStudents.length === 0 && (
            <div className="attendance-empty">
              <CalendarCheck size={40} />
              <h3>
                {selectedStudents.length
                  ? "No matching students"
                  : "No students loaded"}
              </h3>
              <p>
                {selectedStudents.length
                  ? "Try changing your search or filter."
                  : students.length
                    ? "Select a class and section to view students."
                    : "Register students in Student Management first."}
              </p>
            </div>
          )}
        </div>

        <div className="attendance-footer">
          <span>
            Showing {filteredStudents.length} of{" "}
            {selectedStudents.length} students
          </span>

          <div className="attendance-save-area">
            {saved && (
              <span className="attendance-saved">
                <CheckCircle size={15} />
                Saved
              </span>
            )}

            <button
              className="attendance-save-btn"
              onClick={saveAttendance}
              disabled={!selectedStudents.length}
            >
              <Save size={17} />
              Save Attendance
            </button>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="attendance-summary">
        <div>
          <span>Attendance Percentage</span>
          <h2>{percentage}%</h2>
          <p>Present and Late students combined</p>
        </div>

        <div className="attendance-progress">
          <div
            className="attendance-progress-fill"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="attendance-summary-legend">
          <span>Present: {present}</span>
          <span>Absent: {absent}</span>
          <span>Late: {late}</span>
          <span>Leave: {leave}</span>
        </div>
      </div>

    </div>
  );
}

function AttendanceManagement({ currentUser }) {
  const [activeTab, setActiveTab] = useState("students");

  return (
    <div className="attendance-module">
      <div className="attendance-tabs" role="tablist" aria-label="Attendance type">
        <button
          type="button"
          className={activeTab === "students" ? "attendance-tab active" : "attendance-tab"}
          onClick={() => setActiveTab("students")}
        >
          Student Attendance
        </button>
        <button
          type="button"
          className={activeTab === "teachers" ? "attendance-tab active" : "attendance-tab"}
          onClick={() => setActiveTab("teachers")}
        >
          Teacher Attendance
        </button>
      </div>
      {activeTab === "students" ? (
        <StudentAttendance />
      ) : (
        <TeacherAttendance currentUser={currentUser} />
      )}
    </div>
  );
}

export default AttendanceManagement;

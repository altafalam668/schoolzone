
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Users,
  Edit,
  Trash2,
  Eye,
  X,
  GraduationCap,
  Phone,
  Mail,
  User,
} from "lucide-react";
import "./StudentManagement.css";

const initialStudents = [];

function StudentManagement() {
  const [students, setStudents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("schoolzone_students")) || initialStudents;
    } catch {
      return initialStudents;
    }
  });

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const emptyForm = {
    name: "",
    fatherName: "",
    motherName: "",
    dob: "",
    gender: "",
    className: "",
    section: "",
    phone: "",
    email: "",
    address: "",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem("schoolzone_students", JSON.stringify(students));
  }, [students]);

  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.id.toLowerCase().includes(search.toLowerCase()) ||
      student.fatherName.toLowerCase().includes(search.toLowerCase());

    const matchesClass =
      classFilter === "All" || student.className === classFilter;

    return matchesSearch && matchesClass;
  });

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (student) => {
    setForm({
      name: student.name,
      fatherName: student.fatherName,
      motherName: student.motherName,
      dob: student.dob,
      gender: student.gender,
      className: student.className,
      section: student.section,
      phone: student.phone,
      email: student.email,
      address: student.address,
    });

    setEditingId(student.id);
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingId) {
      setStudents((previous) =>
        previous.map((student) =>
          student.id === editingId
            ? { ...student, ...form }
            : student
        )
      );
    } else {
      const newStudent = {
        ...form,
        id: `SZ${Date.now().toString().slice(-8)}`,
      };

      setStudents((previous) => [...previous, newStudent]);
    }

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteStudent = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    setStudents((previous) =>
      previous.filter((student) => student.id !== id)
    );

    if (selectedStudent?.id === id) {
      setSelectedStudent(null);
    }
  };

  const classes = [
    ...new Set(students.map((student) => student.className)),
  ].sort();

  return (
    <div className="student-page">
      <div className="student-heading">
        <div>
          <span className="student-eyebrow">SCHOOL MANAGEMENT</span>
          <h1>Student Management</h1>
          <p>Register, manage and view all student records.</p>
        </div>

        <button className="student-add-btn" onClick={openAddForm}>
          <Plus size={18} /> Add Student
        </button>
      </div>

      <div className="student-stats">
        <div className="student-stat-card">
          <div className="student-stat-icon">
            <Users size={23} />
          </div>
          <div>
            <span>Total Students</span>
            <h2>{students.length}</h2>
          </div>
        </div>

        <div className="student-stat-card">
          <div className="student-stat-icon purple">
            <GraduationCap size={23} />
          </div>
          <div>
            <span>Classes Represented</span>
            <h2>{classes.length}</h2>
          </div>
        </div>
      </div>

      <div className="student-table-panel">
        <div className="student-toolbar">
          <div>
            <h3>All Students</h3>
            <p>Manage your school's student directory.</p>
          </div>

          <div className="student-filters">
            <div className="student-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search name, ID or father..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option value="All">All Classes</option>
              {classes.map((className) => (
                <option key={className} value={className}>
                  {className}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="student-table-scroll">
          <table className="student-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Student ID</th>
                <th>Class</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>
                    <div className="student-name-cell">
                      <div className="student-avatar">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <strong>{student.name}</strong>
                    </div>
                  </td>

                  <td>{student.id}</td>
                  <td>
                    {student.className} - {student.section}
                  </td>
                  <td>{student.gender}</td>
                  <td>{student.phone}</td>

                  <td>
                    <div className="student-actions">
                      <button
                        title="View student"
                        onClick={() => setSelectedStudent(student)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Edit student"
                        onClick={() => openEditForm(student)}
                      >
                        <Edit size={17} />
                      </button>

                      <button
                        title="Delete student"
                        className="delete-action"
                        onClick={() => deleteStudent(student.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredStudents.length === 0 && (
            <div className="student-empty">
              <Users size={40} />
              <h3>No students found</h3>
              <p>
                {students.length === 0
                  ? "Start by registering your first student."
                  : "Try changing your search or class filter."}
              </p>
              {students.length === 0 && (
                <button className="student-add-btn" onClick={openAddForm}>
                  <Plus size={17} /> Add First Student
                </button>
              )}
            </div>
          )}
        </div>

        <div className="student-table-footer">
          Showing {filteredStudents.length} of {students.length} students
        </div>
      </div>

      {showForm && (
        <div
          className="student-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowForm(false);
          }}
        >
          <div className="student-modal">
            <div className="student-modal-heading">
              <div>
                <h2>{editingId ? "Edit Student" : "Register New Student"}</h2>
                <p>Enter the student's information below.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="modal-close"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <h4>Personal Information</h4>

              <div className="student-form-grid">
                <label>
                  Student Name *
                  <input
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Full name"
                  />
                </label>

                <label>
                  Date of Birth *
                  <input
                    type="date"
                    required
                    value={form.dob}
                    onChange={(e) =>
                      setForm({ ...form, dob: e.target.value })
                    }
                  />
                </label>

                <label>
                  Father's Name *
                  <input
                    required
                    value={form.fatherName}
                    onChange={(e) =>
                      setForm({ ...form, fatherName: e.target.value })
                    }
                    placeholder="Father's full name"
                  />
                </label>

                <label>
                  Mother's Name
                  <input
                    value={form.motherName}
                    onChange={(e) =>
                      setForm({ ...form, motherName: e.target.value })
                    }
                    placeholder="Mother's full name"
                  />
                </label>

                <label>
                  Gender *
                  <select
                    required
                    value={form.gender}
                    onChange={(e) =>
                      setForm({ ...form, gender: e.target.value })
                    }
                  >
                    <option value="">Select gender</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Class *
                  <select
                    required
                    value={form.className}
                    onChange={(e) =>
                      setForm({ ...form, className: e.target.value })
                    }
                  >
                    <option value="">Select class</option>
                    {[
                      "Nursery", "LKG", "UKG", "Class 1", "Class 2",
                      "Class 3", "Class 4", "Class 5", "Class 6",
                      "Class 7", "Class 8", "Class 9", "Class 10",
                      "Class 11", "Class 12",
                    ].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Section *
                  <select
                    required
                    value={form.section}
                    onChange={(e) =>
                      setForm({ ...form, section: e.target.value })
                    }
                  >
                    <option value="">Select section</option>
                    {["A", "B", "C", "D", "E"].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
              </div>

              <h4>Contact Information</h4>

              <div className="student-form-grid">
                <label>
                  Phone Number *
                  <input
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="10-digit mobile number"
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="student@example.com"
                  />
                </label>

                <label className="full-width">
                  Home Address *
                  <textarea
                    required
                    rows="3"
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    placeholder="Enter complete address"
                  />
                </label>
              </div>

              <div className="student-form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="student-add-btn">
                  {editingId ? "Update Student" : "Save Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedStudent && (
        <div className="student-modal-overlay">
          <div className="student-modal profile-modal">
            <div className="student-modal-heading">
              <div>
                <h2>Student Profile</h2>
                <p>Complete student information</p>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="modal-close"
              >
                <X size={21} />
              </button>
            </div>

            <div className="profile-header">
              <div className="profile-avatar">
                {selectedStudent.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3>{selectedStudent.name}</h3>
                <p>{selectedStudent.id}</p>
                <span>{selectedStudent.className} - {selectedStudent.section}</span>
              </div>
            </div>

            <div className="profile-details">
              <p><User size={17} /> Father's Name: {selectedStudent.fatherName}</p>
              <p><User size={17} /> Mother's Name: {selectedStudent.motherName || "Not provided"}</p>
              <p><GraduationCap size={17} /> Gender: {selectedStudent.gender}</p>
              <p><Mail size={17} /> Email: {selectedStudent.email || "Not provided"}</p>
              <p><Phone size={17} /> Phone: {selectedStudent.phone}</p>
              <p>Date of Birth: {selectedStudent.dob}</p>
              <p>Address: {selectedStudent.address}</p>
            </div>

            <button
              className="student-add-btn profile-edit"
              onClick={() => {
                openEditForm(selectedStudent);
                setSelectedStudent(null);
              }}
            >
              <Edit size={17} /> Edit Profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentManagement;

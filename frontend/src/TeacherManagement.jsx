
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Users,
  GraduationCap,
  Edit,
  Trash2,
  Eye,
  X,
  Phone,
  Mail,
  BookOpen,
  Briefcase,
} from "lucide-react";
import "./TeacherManagement.css";

const emptyForm = {
  name: "",
  dob: "",
  gender: "",
  qualification: "",
  experience: "",
  subject: "",
  className: "",
  section: "",
  phone: "",
  email: "",
  address: "",
};

function TeacherManagement() {
  const [teachers, setTeachers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("schoolzone_teachers")) || [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem("schoolzone_teachers", JSON.stringify(teachers));
  }, [teachers]);

  const subjects = [...new Set(teachers.map(t => t.subject).filter(Boolean))].sort();

  const filteredTeachers = teachers.filter(teacher => {
    const query = search.toLowerCase();

    const matchesSearch =
      teacher.name.toLowerCase().includes(query) ||
      teacher.id.toLowerCase().includes(query) ||
      teacher.subject.toLowerCase().includes(query);

    const matchesSubject =
      subjectFilter === "All" || teacher.subject === subjectFilter;

    return matchesSearch && matchesSubject;
  });

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = teacher => {
    setForm({
      name: teacher.name,
      dob: teacher.dob,
      gender: teacher.gender,
      qualification: teacher.qualification,
      experience: teacher.experience,
      subject: teacher.subject,
      className: teacher.className,
      section: teacher.section,
      phone: teacher.phone,
      email: teacher.email,
      address: teacher.address,
    });

    setEditingId(teacher.id);
    setShowForm(true);
  };

  const handleSubmit = e => {
    e.preventDefault();

    if (editingId) {
      setTeachers(previous =>
        previous.map(teacher =>
          teacher.id === editingId
            ? { ...teacher, ...form }
            : teacher
        )
      );
    } else {
      const newTeacher = {
        ...form,
        id: `SZT${Date.now().toString().slice(-8)}`,
      };

      setTeachers(previous => [...previous, newTeacher]);
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteTeacher = id => {
    if (!window.confirm("Are you sure you want to delete this teacher?")) {
      return;
    }

    setTeachers(previous =>
      previous.filter(teacher => teacher.id !== id)
    );

    if (selectedTeacher?.id === id) {
      setSelectedTeacher(null);
    }
  };

  return (
    <div className="teacher-page">
      <div className="teacher-heading">
        <div>
          <span className="teacher-eyebrow">SCHOOL MANAGEMENT</span>
          <h1>Teacher Management</h1>
          <p>Register, manage and view your school's teachers.</p>
        </div>

        <button className="teacher-add-btn" onClick={openAddForm}>
          <Plus size={18} /> Add Teacher
        </button>
      </div>

      <div className="teacher-stats">
        <div className="teacher-stat-card">
          <div className="teacher-stat-icon">
            <Users size={23} />
          </div>
          <div>
            <span>Total Teachers</span>
            <h2>{teachers.length}</h2>
          </div>
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon purple">
            <BookOpen size={23} />
          </div>
          <div>
            <span>Subjects Covered</span>
            <h2>{subjects.length}</h2>
          </div>
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon green">
            <Briefcase size={23} />
          </div>
          <div>
            <span>Experienced Teachers</span>
            <h2>
              {teachers.filter(t => Number(t.experience) >= 5).length}
            </h2>
          </div>
        </div>
      </div>

      <div className="teacher-table-panel">
        <div className="teacher-toolbar">
          <div>
            <h3>All Teachers</h3>
            <p>Manage your school's teaching staff.</p>
          </div>

          <div className="teacher-filters">
            <div className="teacher-search">
              <Search size={17} />
              <input
                placeholder="Search name, ID or subject..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              value={subjectFilter}
              onChange={e => setSubjectFilter(e.target.value)}
            >
              <option value="All">All Subjects</option>
              {subjects.map(subject => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="teacher-table-scroll">
          <table className="teacher-table">
            <thead>
              <tr>
                <th>Teacher</th>
                <th>Teacher ID</th>
                <th>Subject</th>
                <th>Qualification</th>
                <th>Experience</th>
                <th>Class</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredTeachers.map(teacher => (
                <tr key={teacher.id}>
                  <td>
                    <div className="teacher-name-cell">
                      <div className="teacher-avatar">
                        {teacher.name.charAt(0).toUpperCase()}
                      </div>
                      <strong>{teacher.name}</strong>
                    </div>
                  </td>

                  <td>{teacher.id}</td>
                  <td>{teacher.subject}</td>
                  <td>{teacher.qualification}</td>
                  <td>{teacher.experience} years</td>
                  <td>{teacher.className} - {teacher.section}</td>

                  <td>
                    <div className="teacher-actions">
                      <button
                        title="View profile"
                        onClick={() => setSelectedTeacher(teacher)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Edit teacher"
                        onClick={() => openEditForm(teacher)}
                      >
                        <Edit size={17} />
                      </button>

                      <button
                        title="Delete teacher"
                        className="teacher-delete"
                        onClick={() => deleteTeacher(teacher.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredTeachers.length === 0 && (
            <div className="teacher-empty">
              <GraduationCap size={42} />
              <h3>No teachers found</h3>
              <p>
                {teachers.length === 0
                  ? "Register your first teacher to get started."
                  : "Try another search or subject filter."}
              </p>

              {teachers.length === 0 && (
                <button className="teacher-add-btn" onClick={openAddForm}>
                  <Plus size={17} /> Add First Teacher
                </button>
              )}
            </div>
          )}
        </div>

        <div className="teacher-footer">
          Showing {filteredTeachers.length} of {teachers.length} teachers
        </div>
      </div>

      {showForm && (
        <div
          className="teacher-overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setShowForm(false);
          }}
        >
          <div className="teacher-modal">
            <div className="teacher-modal-heading">
              <div>
                <h2>{editingId ? "Edit Teacher" : "Register New Teacher"}</h2>
                <p>Enter the teacher's information below.</p>
              </div>

              <button
                type="button"
                className="teacher-close"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <h4>Personal Information</h4>

              <div className="teacher-form-grid">
                <label>
                  Full Name *
                  <input
                    required
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="Teacher's full name"
                  />
                </label>

                <label>
                  Date of Birth *
                  <input
                    required
                    type="date"
                    value={form.dob}
                    onChange={e => setForm({ ...form, dob: e.target.value })}
                  />
                </label>

                <label>
                  Gender *
                  <select
                    required
                    value={form.gender}
                    onChange={e => setForm({ ...form, gender: e.target.value })}
                  >
                    <option value="">Select gender</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Qualification *
                  <input
                    required
                    value={form.qualification}
                    onChange={e => setForm({ ...form, qualification: e.target.value })}
                    placeholder="e.g. B.Ed, M.Sc"
                  />
                </label>

                <label>
                  Experience (years) *
                  <input
                    required
                    type="number"
                    min="0"
                    max="60"
                    value={form.experience}
                    onChange={e => setForm({ ...form, experience: e.target.value })}
                    placeholder="e.g. 5"
                  />
                </label>

                <label>
                  Subject *
                  <select
                    required
                    value={form.subject}
                    onChange={e => setForm({ ...form, subject: e.target.value })}
                  >
                    <option value="">Select subject</option>
                    {[
                      "Mathematics", "English", "Hindi", "Science",
                      "Physics", "Chemistry", "Biology", "Computer Science",
                      "Social Science", "History", "Geography",
                      "Physical Education", "Other",
                    ].map(subject => (
                      <option key={subject}>{subject}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Assigned Class *
                  <select
                    required
                    value={form.className}
                    onChange={e => setForm({ ...form, className: e.target.value })}
                  >
                    <option value="">Select class</option>
                    {[
                      "Nursery", "LKG", "UKG", "Class 1", "Class 2",
                      "Class 3", "Class 4", "Class 5", "Class 6",
                      "Class 7", "Class 8", "Class 9", "Class 10",
                      "Class 11", "Class 12",
                    ].map(item => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Section *
                  <select
                    required
                    value={form.section}
                    onChange={e => setForm({ ...form, section: e.target.value })}
                  >
                    <option value="">Select section</option>
                    {["A", "B", "C", "D", "E"].map(item => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
              </div>

              <h4>Contact Information</h4>

              <div className="teacher-form-grid">
                <label>
                  Phone Number *
                  <input
                    required
                    type="tel"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                  />
                </label>

                <label>
                  Email Address *
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="teacher@example.com"
                  />
                </label>

                <label className="teacher-full-width">
                  Home Address *
                  <textarea
                    required
                    rows="3"
                    value={form.address}
                    onChange={e => setForm({ ...form, address: e.target.value })}
                    placeholder="Enter complete address"
                  />
                </label>
              </div>

              <div className="teacher-form-actions">
                <button
                  type="button"
                  className="teacher-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="teacher-add-btn">
                  {editingId ? "Update Teacher" : "Save Teacher"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedTeacher && (
        <div className="teacher-overlay">
          <div className="teacher-modal teacher-profile-modal">
            <div className="teacher-modal-heading">
              <div>
                <h2>Teacher Profile</h2>
                <p>Complete teacher information.</p>
              </div>

              <button
                className="teacher-close"
                onClick={() => setSelectedTeacher(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="teacher-profile-header">
              <div className="teacher-profile-avatar">
                {selectedTeacher.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3>{selectedTeacher.name}</h3>
                <p>{selectedTeacher.id}</p>
                <span>{selectedTeacher.subject} Teacher</span>
              </div>
            </div>

            <div className="teacher-profile-details">
              <p><GraduationCap size={17} /> Qualification: {selectedTeacher.qualification}</p>
              <p><Briefcase size={17} /> Experience: {selectedTeacher.experience} years</p>
              <p><BookOpen size={17} /> Class: {selectedTeacher.className} - {selectedTeacher.section}</p>
              <p>Gender: {selectedTeacher.gender}</p>
              <p>Date of Birth: {selectedTeacher.dob}</p>
              <p><Phone size={17} /> Phone: {selectedTeacher.phone}</p>
              <p><Mail size={17} /> Email: {selectedTeacher.email}</p>
              <p>Address: {selectedTeacher.address}</p>
            </div>

            <button
              className="teacher-add-btn teacher-profile-edit"
              onClick={() => {
                openEditForm(selectedTeacher);
                setSelectedTeacher(null);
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

export default TeacherManagement;

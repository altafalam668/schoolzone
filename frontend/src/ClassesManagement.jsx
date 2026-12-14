
import { useEffect, useState } from "react";
import "./ClassesManagement.css";

const STORAGE_KEY = "schoolzone_classes";

function ClassesManagement() {
    const [classes, setClasses] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    });

    const [teachers] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("schoolzone_teachers")) || [];
        } catch {
            return [];
        }
    });

    const [students] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("schoolzone_students")) || [];
        } catch {
            return [];
        }
    });

    const emptyForm = {
        className: "",
        sections: "A",
        classTeacher: "",
        capacity: ""
    };

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));
    }, [classes]);

    const getStudentCount = (classItem, section) => {
        return students.filter(
            (student) =>
                student.className === classItem.className &&
                student.section === section
        ).length;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const className = form.className.trim();
        const sections = form.sections
            .split(",")
            .map((section) => section.trim().toUpperCase())
            .filter(Boolean);

        if (!className || sections.length === 0 || !form.capacity) {
            alert("Please fill all required fields.");
            return;
        }

        const duplicate = classes.some(
            (item) =>
                item.className.toLowerCase() === className.toLowerCase() &&
                item.id !== editingId
        );

        if (duplicate) {
            alert("This class already exists.");
            return;
        }

        const classData = {
            id: editingId || `SZC${Date.now()}`,
            className,
            sections: [...new Set(sections)],
            classTeacher: form.classTeacher,
            capacity: Number(form.capacity)
        };

        if (editingId) {
            setClasses((previous) =>
                previous.map((item) =>
                    item.id === editingId ? classData : item
                )
            );
        } else {
            setClasses((previous) => [...previous, classData]);
        }

        setForm(emptyForm);
        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (item) => {
        setForm({
            className: item.className,
            sections: item.sections.join(", "),
            classTeacher: item.classTeacher || "",
            capacity: String(item.capacity)
        });

        setEditingId(item.id);
        setShowForm(true);
    };

    const handleDelete = (id) => {
        if (window.confirm("Are you sure you want to delete this class?")) {
            setClasses((previous) =>
                previous.filter((item) => item.id !== id)
            );
        }
    };

    const filteredClasses = classes.filter((item) =>
        item.className.toLowerCase().includes(search.toLowerCase())
    );

    const totalSections = classes.reduce(
        (total, item) => total + item.sections.length,
        0
    );

    const totalStudents = students.length;

    return (
        <div className="classes-page">
            <div className="classes-heading">
                <div>
                    <span className="classes-label">ACADEMIC MANAGEMENT</span>
                    <h1>Classes Management</h1>
                    <p>Create classes, manage sections and assign class teachers.</p>
                </div>

                <button
                    className="classes-add-btn"
                    onClick={() => {
                        setForm(emptyForm);
                        setEditingId(null);
                        setShowForm(true);
                    }}
                >
                    + Add New Class
                </button>
            </div>

            <div className="classes-stats">
                <div className="classes-stat-card">
                    <span>Total Classes</span>
                    <h2>{classes.length}</h2>
                </div>

                <div className="classes-stat-card">
                    <span>Total Sections</span>
                    <h2>{totalSections}</h2>
                </div>

                <div className="classes-stat-card">
                    <span>Total Students</span>
                    <h2>{totalStudents}</h2>
                </div>

                <div className="classes-stat-card">
                    <span>Available Teachers</span>
                    <h2>{teachers.length}</h2>
                </div>
            </div>

            {showForm && (
                <div className="classes-form-card">
                    <div className="classes-form-heading">
                        <h2>{editingId ? "Edit Class" : "Add New Class"}</h2>
                        <button
                            type="button"
                            onClick={() => {
                                setShowForm(false);
                                setEditingId(null);
                                setForm(emptyForm);
                            }}
                        >
                            ✕
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="classes-form-grid">
                            <div>
                                <label>Class Name *</label>
                                <input
                                    value={form.className}
                                    onChange={(e) =>
                                        setForm({ ...form, className: e.target.value })
                                    }
                                    placeholder="Example: Class 10"
                                    required
                                />
                            </div>

                            <div>
                                <label>Sections * (comma separated)</label>
                                <input
                                    value={form.sections}
                                    onChange={(e) =>
                                        setForm({ ...form, sections: e.target.value })
                                    }
                                    placeholder="Example: A, B, C"
                                    required
                                />
                            </div>

                            <div>
                                <label>Class Teacher</label>
                                <select
                                    value={form.classTeacher}
                                    onChange={(e) =>
                                        setForm({ ...form, classTeacher: e.target.value })
                                    }
                                >
                                    <option value="">Select Teacher</option>
                                    {teachers.map((teacher) => (
                                        <option key={teacher.id} value={teacher.id}>
                                            {teacher.name} - {teacher.subject}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label>Class Capacity *</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={form.capacity}
                                    onChange={(e) =>
                                        setForm({ ...form, capacity: e.target.value })
                                    }
                                    placeholder="Example: 50"
                                    required
                                />
                            </div>
                        </div>

                        <div className="classes-form-actions">
                            <button type="button" onClick={() => setShowForm(false)}>
                                Cancel
                            </button>
                            <button type="submit" className="classes-save-btn">
                                {editingId ? "Update Class" : "Save Class"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="classes-table-card">
                <div className="classes-table-heading">
                    <div>
                        <h2>All Classes</h2>
                        <p>Manage your school's classes and sections.</p>
                    </div>

                    <input
                        className="classes-search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search classes..."
                    />
                </div>

                {filteredClasses.length === 0 ? (
                    <div className="classes-empty">
                        <h3>No classes found</h3>
                        <p>Add your first class to get started.</p>
                    </div>
                ) : (
                    <div className="classes-table-scroll">
                        <table className="classes-table">
                            <thead>
                                <tr>
                                    <th>Class Name</th>
                                    <th>Sections</th>
                                    <th>Class Teacher</th>
                                    <th>Students</th>
                                    <th>Capacity</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredClasses.map((item) => {
                                    const teacher = teachers.find(
                                        (t) => t.id === item.classTeacher
                                    );

                                    const studentCount = item.sections.reduce(
                                        (total, section) =>
                                            total + getStudentCount(item, section),
                                        0
                                    );

                                    return (
                                        <tr key={item.id}>
                                            <td><strong>{item.className}</strong></td>

                                            <td>
                                                <div className="classes-section-tags">
                                                    {item.sections.map((section) => (
                                                        <span key={section}>{section}</span>
                                                    ))}
                                                </div>
                                            </td>

                                            <td>{teacher?.name || "Not assigned"}</td>
                                            <td>{studentCount}</td>
                                            <td>{item.capacity}</td>

                                            <td>
                                                <div className="classes-actions">
                                                    <button onClick={() => handleEdit(item)}>
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="classes-delete-btn"
                                                        onClick={() => handleDelete(item.id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ClassesManagement;


import { useEffect, useState } from "react";
import "./ExaminationManagement.css";

const STORAGE_KEY = "schoolzone_examinations";

function ExaminationManagement() {
    const [exams, setExams] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    });

    const [classes] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("schoolzone_classes")) || [];
        } catch {
            return [];
        }
    });

    const emptyForm = {
        examName: "",
        examType: "Unit Test",
        className: "",
        startDate: "",
        endDate: "",
        academicYear: "2026-2027",
        description: ""
    };

    const [form, setForm] = useState(emptyForm);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
    }, [exams]);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (form.endDate < form.startDate) {
            alert("End date cannot be before start date.");
            return;
        }

        const duplicate = exams.some(
            (exam) =>
                exam.examName.toLowerCase() === form.examName.trim().toLowerCase() &&
                exam.className === form.className &&
                exam.id !== editingId
        );

        if (duplicate) {
            alert("An examination with this name already exists for this class.");
            return;
        }

        const examData = {
            ...form,
            examName: form.examName.trim(),
            id: editingId || `SZE${Date.now()}`,
            status: "Scheduled",
            subjects: editingId
                ? exams.find((exam) => exam.id === editingId)?.subjects || []
                : []
        };

        if (editingId) {
            setExams((previous) =>
                previous.map((exam) =>
                    exam.id === editingId ? examData : exam
                )
            );
        } else {
            setExams((previous) => [...previous, examData]);
        }

        setForm(emptyForm);
        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (exam) => {
        setForm({
            examName: exam.examName,
            examType: exam.examType,
            className: exam.className,
            startDate: exam.startDate,
            endDate: exam.endDate,
            academicYear: exam.academicYear,
            description: exam.description || ""
        });

        setEditingId(exam.id);
        setShowForm(true);
    };

    const handleDelete = (id) => {
        if (window.confirm("Delete this examination?")) {
            setExams((previous) =>
                previous.filter((exam) => exam.id !== id)
            );
        }
    };

    const filteredExams = exams.filter((exam) =>
        `${exam.examName} ${exam.className} ${exam.examType}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const getStatus = (exam) => {
        const today = new Date().toISOString().slice(0, 10);

        if (today < exam.startDate) return "Upcoming";
        if (today > exam.endDate) return "Completed";
        return "Ongoing";
    };

    return (
        <div className="examination-page">
            <div className="examination-heading">
                <div>
                    <span className="examination-label">ACADEMIC MANAGEMENT</span>
                    <h1>Examinations</h1>
                    <p>Create and manage your school's examinations.</p>
                </div>

                <button
                    className="exam-add-btn"
                    onClick={() => {
                        setForm({
                            ...emptyForm,
                            className: classes[0]?.className || ""
                        });
                        setEditingId(null);
                        setShowForm(true);
                    }}
                >
                    + Create Examination
                </button>
            </div>

            <div className="exam-stats">
                <div className="exam-stat-card">
                    <span>Total Examinations</span>
                    <h2>{exams.length}</h2>
                </div>

                <div className="exam-stat-card">
                    <span>Upcoming</span>
                    <h2>{exams.filter((exam) => getStatus(exam) === "Upcoming").length}</h2>
                </div>

                <div className="exam-stat-card">
                    <span>Ongoing</span>
                    <h2>{exams.filter((exam) => getStatus(exam) === "Ongoing").length}</h2>
                </div>

                <div className="exam-stat-card">
                    <span>Completed</span>
                    <h2>{exams.filter((exam) => getStatus(exam) === "Completed").length}</h2>
                </div>
            </div>

            {showForm && (
                <div className="exam-form-card">
                    <div className="exam-form-heading">
                        <h2>{editingId ? "Edit Examination" : "Create Examination"}</h2>
                        <button
                            type="button"
                            onClick={() => {
                                setShowForm(false);
                                setEditingId(null);
                            }}
                        >
                            ✕
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="exam-form-grid">
                            <div>
                                <label>Examination Name *</label>
                                <input
                                    value={form.examName}
                                    onChange={(e) =>
                                        setForm({ ...form, examName: e.target.value })
                                    }
                                    placeholder="Example: First Term Examination"
                                    required
                                />
                            </div>

                            <div>
                                <label>Examination Type *</label>
                                <select
                                    value={form.examType}
                                    onChange={(e) =>
                                        setForm({ ...form, examType: e.target.value })
                                    }
                                >
                                    <option>Unit Test</option>
                                    <option>Half Yearly</option>
                                    <option>Annual Examination</option>
                                    <option>Monthly Test</option>
                                    <option>Practical Examination</option>
                                    <option>Pre-Board Examination</option>
                                    <option>Other</option>
                                </select>
                            </div>

                            <div>
                                <label>Class *</label>
                                <select
                                    value={form.className}
                                    onChange={(e) =>
                                        setForm({ ...form, className: e.target.value })
                                    }
                                    required
                                >
                                    <option value="">Select Class</option>
                                    {classes.map((item) => (
                                        <option key={item.id} value={item.className}>
                                            {item.className}
                                        </option>
                                    ))}
                                </select>
                                {classes.length === 0 && (
                                    <small>Add classes in Classes Management first.</small>
                                )}
                            </div>

                            <div>
                                <label>Academic Year *</label>
                                <input
                                    value={form.academicYear}
                                    onChange={(e) =>
                                        setForm({ ...form, academicYear: e.target.value })
                                    }
                                    placeholder="2026-2027"
                                    required
                                />
                            </div>

                            <div>
                                <label>Start Date *</label>
                                <input
                                    type="date"
                                    value={form.startDate}
                                    onChange={(e) =>
                                        setForm({ ...form, startDate: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            <div>
                                <label>End Date *</label>
                                <input
                                    type="date"
                                    value={form.endDate}
                                    min={form.startDate || undefined}
                                    onChange={(e) =>
                                        setForm({ ...form, endDate: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            <div className="exam-full-width">
                                <label>Description</label>
                                <textarea
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm({ ...form, description: e.target.value })
                                    }
                                    placeholder="Optional examination details..."
                                    rows="3"
                                />
                            </div>
                        </div>

                        <div className="exam-form-actions">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false);
                                    setEditingId(null);
                                }}
                            >
                                Cancel
                            </button>

                            <button type="submit" className="exam-save-btn">
                                {editingId ? "Update Examination" : "Save Examination"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="exam-table-card">
                <div className="exam-table-heading">
                    <div>
                        <h2>All Examinations</h2>
                        <p>View and manage examination schedules.</p>
                    </div>

                    <input
                        className="exam-search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search examinations..."
                    />
                </div>

                {filteredExams.length === 0 ? (
                    <div className="exam-empty">
                        <h3>No examinations found</h3>
                        <p>Create your first examination to get started.</p>
                    </div>
                ) : (
                    <div className="exam-table-scroll">
                        <table className="exam-table">
                            <thead>
                                <tr>
                                    <th>Examination</th>
                                    <th>Type</th>
                                    <th>Class</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Academic Year</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredExams.map((exam) => {
                                    const status = getStatus(exam);

                                    return (
                                        <tr key={exam.id}>
                                            <td><strong>{exam.examName}</strong></td>
                                            <td>{exam.examType}</td>
                                            <td>{exam.className}</td>
                                            <td>{exam.startDate}</td>
                                            <td>{exam.endDate}</td>
                                            <td>{exam.academicYear}</td>
                                            <td>
                                                <span className={`exam-status ${status.toLowerCase()}`}>
                                                    {status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="exam-actions">
                                                    <button onClick={() => handleEdit(exam)}>
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="exam-delete-btn"
                                                        onClick={() => handleDelete(exam.id)}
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

export default ExaminationManagement;

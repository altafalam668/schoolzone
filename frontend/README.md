# 🏫 Schoolzone – School Management System

**A modern and user-friendly School Management System built to simplify everyday school administration.**

Schoolzone is a web-based school management application designed to manage students, teachers, attendance, fees, classes, and examinations from one place. It provides a clean dashboard and an organized interface to make school administration easier and more efficient.

---

## ✨ Features

### 📊 Dashboard
- Overview of school activities.
- Student and teacher statistics.
- Attendance summary.
- Fees collection overview.
- Dynamic dashboard data.

### 👨‍🎓 Student Management
- Add and manage student records.
- Store personal and academic details.
- View student information.

### 👩‍🏫 Teacher Management
- Add and manage teacher profiles.
- Store contact, qualification, and subject details.

### 📅 Attendance Management
- Mark student attendance.
- Manage teacher attendance.
- Support Present, Absent, Late, and Leave statuses.
- Edit and delete attendance records.

### 💰 Fees Management
- Manage fee structures.
- Record student fee payments.
- Track collected fees.

### 🏫 Classes Management
- Create and manage classes.
- Manage class sections.
- Assign class teachers.
- Set class capacity.

### 📝 Examination Management
- Schedule examinations.
- Manage examination details.
- Track upcoming, ongoing, and completed examinations.

### ⚙️ Settings
- School information.
- Academic session details.
- Admin profile settings.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend UI |
| Vite | Development and build tool |
| JavaScript | Application logic |
| Tailwind CSS | Styling |
| Browser LocalStorage | Prototype data storage |
| Git & GitHub | Version control |

---

## 📁 Project Structure

```text
Schoolzone/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── Settings.jsx
│   │   ├── components/
│   │   └── ...
│   │
│   ├── public/
│   ├── index.html
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

*Note: The structure may change as the project develops.*

---

## 🚀 Getting Started

Follow these steps to run Schoolzone locally.

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Frontend

```bash
cd Schoolzone/frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm run dev
```

### 5. Open in Browser

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

---

## 🔮 Future Improvements

- Backend integration using FastAPI.
- Database integration for persistent storage.
- Secure authentication and role-based access.
- Attendance history and reports.
- Timetable management.
- School calendar.
- Examination marks and results.
- Student report cards.
- Multi-user and multi-device access.

---

## ⚠️ Current Project Status

Schoolzone is currently under active development.

The current prototype uses browser LocalStorage for data storage. Data is stored locally in the browser and is not automatically synchronized across different devices or users.

Backend integration and production-ready authentication are planned for future development.

---

## 🎯 Project Goal

The goal of Schoolzone is to create a simple, organized, and efficient digital platform that helps schools manage their daily administrative activities with less effort.

---

## 👨‍💻 Developer

**Developed with ❤️ as a learning and development project.**

### ⭐ Support

If you find this project interesting, consider giving it a star on GitHub!

---

*Schoolzone – Simplifying School Management.*

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

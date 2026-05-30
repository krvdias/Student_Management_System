# Student Management System - Version 2.0

A comprehensive, full-stack school management solution designed to streamline administrative tasks, academic tracking, and financial management.

## 🚀 Technologies Used

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Axios.
- **Backend**: Node.js, Express.js.
- **Database**: MySQL, Sequelize ORM.
- **Authentication**: JWT (JSON Web Tokens) with Refresh Token rotation.
- **Scheduling**: Node-cron for automated background tasks.

---

## ✨ Key Features

### 🔐 Authentication & Security
- **Multi-layered Auth**: Secure login and registration for administrators.
- **Session Management**: JWT-based authentication with high-security refresh token logic.
- **Password Recovery**: OTP-based (One-Time Password) reset system for forgotten passwords, enforcing strict 8-character password security.
- **Unauthorized Handling**: Automated session expiration detection and logout redirect.

### 📊 Dashboard
- **Overview metrics**: Real-time summary of student counts, teacher statistics, and financial health.

### 🎓 Student Management
- **Full CRUD**: Add, edit, view, and delete student records.
- **Automated Registering**: Systematic tracking via unique student registration numbers.
- **Advanced Filtering**: Search by name or registration number, and filter by class.
- **Detailed Profiles**: Track personal info, guardian details, and school-specific metadata (Religion, Teachers' Child status, etc.).

### 👨‍🏫 Staff & Academic Management
- **Teacher Management**: Track staff details and assign them to specific classes.
- **Class Management**: Define classes, monitor student counts per class, and assign class teachers.
- **Subject Management**: Manage the school syllabus across different grades.
- **Term Configurations (New in v2.0)**: Define customized academic term counts (e.g., 2 or 3 terms) and set distinct start/end months individually for each class.

### 📝 Academic Tracking (Marks)
- **Dynamic Grade Recording**: Effortless mark entry seamlessly adapting to the specific term count limits set by each class's Term Configuration.
- **Performance Analytics**: Automated, real-time calculation of GPA and Average per student based on marks.
- **History**: Track student performance over multiple terms and years to monitor progress.

### 💰 Financial Management (Payment System)
- **Fee Management**: Define class-specific fee structures.
- **Smart Payment Processing (Enhanced in v2.0)**: 
    - Auto-lookup students by Register Number.
    - **Dynamic Term Selection**: Dropdowns dynamically populate and auto-select the current term based on today's date against the student's specific class Term Configuration.
    - **Overpayment & Rolling Credit**: Students who pay more than their term fee automatically receive a positive "Credit Balance" applied directly against future fees.
    - **Intelligent Discount Handling**: 100% discounts automatically mark terms as "Paid" and accurately capture payment dates.
    - Supports various payment methods (Cash, Visa, Master, Cheque, Bank Transfer).
- **Automatic Term Rotation**: System automatically checks for term transitions and creates pending records for current terms.
- **Manual Sync**: An administrative "SYNC" button to force-trigger term updates and payment status checks.

### 🤖 Automation & Notifications
- **Cron Jobs**: Automated daily tasks to update payment statuses (marking unpaid terms as "Not Paid" and rotating to the next term, accurately respecting each student's specific Class Term Configuration).
- **Global Notifications**: Real-time alerts for actions like adding students, updating payments, and academic milestones.

---

## 🛠️ Installation & Setup

### Backend
1. Navigate to `/backend`.
2. Run `npm install`.
3. Configure your MySQL connection in `.env` (Port 3307 by default for XAMPP users).
4. Run `npm start`.

### Frontend
1. Navigate to `/frontend`.
2. Run `npm install`.
3. Configure `FRONTEND_ORINGINE` and API base URLs in `.env`.
4. Run `npm run dev`.

---

## 📅 Version History
- **v2.0**: Major upgrade adding customizable class Term Configurations, rolling payment credits (overpayment logic), dynamic UI syncing, intelligent 100% discount handling, and improved password security requirements.
- **v1.0**: Initial release featuring core student, teacher, academic, and payment management modules with automated sync.
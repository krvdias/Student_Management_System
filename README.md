# Student Management System - Version 2.1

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
- **Term Configurations**: Define customized academic term counts (e.g., 2 or 3 terms) and set distinct start/end months individually for each class.

### 📝 Academic Tracking (Marks)
- **Dynamic Grade Recording**: Effortless mark entry seamlessly adapting to the specific term count limits set by each class's Term Configuration.
- **Performance Analytics**: Automated, real-time calculation of GPA and Average per student based on marks.
- **History**: Track student performance over multiple terms and years to monitor progress.

### 💰 Financial Management (Payment System)

- **Fee Management**: Define class-specific fee structures including base fee and service charge.
- **Smart Payment Processing**:
  - Auto-lookup students by Register Number.
  - **Dynamic Term Selection**: Dropdowns dynamically populate and auto-select the current term based on today's date against the student's specific class Term Configuration.
  - **Overpayment & Rolling Credit**: Students who pay more than their term fee automatically receive a positive "Credit Balance" applied directly against future fees.
  - **Intelligent Discount Handling**: 100% discounts automatically mark terms as "Paid" and accurately capture payment dates. Two discount modes: full amount or excluding service charge.
  - Supports various payment methods (Cash, Visa, Master, Cheque, Bank Transfer).

- **Advanced Arrears Management (New in v2.1)**:
  - **Arrears-Only Payment Mode**: A dedicated payment type to settle outstanding debts from previous terms without forcing the student to pay the current term immediately.
  - **Partial Arrears Settlement**: When paying arrears, staff can enter a custom amount (e.g., pay only Rs. 1,000 out of Rs. 5,000 owed) — the system distributes funds to the oldest unpaid terms first.
  - **Automatic Full Settlement**: A single "Full Payment" on the current term covers all outstanding arrears from previous terms plus the current term fee in one transaction, applied oldest-first.
  - **Arrears & Credit Display**: The payment form clearly shows "Previous Arrears" (in red) or "Credit / Overpaid" (in green) as separate indicators.
  - **Smart Total Due**: The "Total Due" display intelligently adapts — shows only arrears when in Arrears-Only mode, or arrears + current term fee when paying for a new term.

- **Payment Transaction Ledger (New in v2.1)**:
  - Every individual payment incident is recorded as a child `PaymentTransaction` record linked to the parent term fee record.
  - Provides a complete audit trail — even if a student pays the same term in 3 separate incidents, each payment is preserved as a distinct transaction.
  - The parent term record (`StudentFees`) always reflects the running `paid_amount` and current `status`.

- **Payment History UI (New in v2.1)**:
  - A dedicated **Payment History panel** accessible by sliding left from the main Payment Update form (no separate popup window).
  - Displays each term's **discounted final fee**, **paid amount**, and **remaining balance** in separate columns with colour-coded indicators (green = paid, red = due).
  - **Collapsible Transaction Rows**: Each term row has a ▼ expand button to reveal individual child transactions aligned under the correct columns.
  - **Payment Status Badges**: PAID (green), PARTIAL PAID (orange), PENDING (yellow), NOT PAID (red).

- **Arrears Indicator in Payment Table (New in v2.1)**:
  - The main Payment list table now shows an **Arrears badge** on student rows with outstanding debts, and a **Credit badge** (in a different color) for students who have overpaid.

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
4. Run `node sync_db.js` once after updating models to sync the database schema (adds the `PaymentTransaction` table).
5. Run `npm start`.

### Frontend
1. Navigate to `/frontend`.
2. Run `npm install`.
3. Configure `FRONTEND_ORINGINE` and API base URLs in `.env`.
4. Run `npm run dev`.

---

## 📅 Version History
- **v2.1**: Advanced payment features — Arrears-Only payment mode, partial arrears settlement, Payment Transaction Ledger (child records per payment incident), Payment History slide panel with collapsible transaction rows, discounted amount display, and smart Total Due calculation.
- **v2.0**: Major upgrade adding customizable class Term Configurations, rolling payment credits (overpayment logic), dynamic UI syncing, intelligent 100% discount handling, and improved password security requirements.
- **v1.0**: Initial release featuring core student, teacher, academic, and payment management modules with automated sync.
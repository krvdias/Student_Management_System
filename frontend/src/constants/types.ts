export interface LoginData {
  username: string;
  password: string;
}

export interface refreshTokenData {
    refreshToken: string
}

export interface LogoutData {
    id: string;
}

export interface Notification {
  id: string;
  message: string;
  is_read: boolean;
  createdAt: string;
}

export interface NotificationResponse {
  notifications: Notification[];
  unreadCount: number;
};

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface RequestPasswordData {
  email: string;
}

export interface VerifyOtpData {
  email: string;
  secretCode: string;
}

export interface ResetPasswordData {
  email: string;
  newPassword: string;
}

export interface eventData {
    id: number;
    title: string;
    coordinator: string;
    event_date: string;
    createdAt: string;
    updatedAt: string;
}

export interface EventData {
    title: string;
    user_id: string;
    coordinator: string;
    event_date: string;
}

export interface searchStudentData {
  searchTerm: string;
}

export interface ClassStudent {
  id: number
  name: string
  year: string
}

export interface Student {
  fees: number;
  discount?: number;
  discounted_amount?: number;
  paid_amount?: number;
  method: string | null;
  id: number
  user_id: string | null
  first_name: string
  last_name: string
  dob: string
  address: string
  gender: string
  gardian: string
  religion: string
  mobile: string
  register_no: string
  addmission_date: string
  thired_or_upper: boolean
  teacher_child: boolean
  leave_date: string | null
  classes: number
  class: number
  classStudent: ClassStudent // Reference to ClassStudent interface
  firstName: string,
  lastName: string,
  dateOfBirth: string,
  thiredOrUpper: boolean,
  teacherChild: boolean,
  registerNo: string,
  addmissionDate: string,
  leaveDate: string | null,
}

export interface StudentData {
  user_id: string | null;
  firstName: string,
  lastName: string,
  dateOfBirth: string,
  address: string,
  gardian: string,
  gender: string,
  religion: string,
  mobile: string,
  thiredOrUpper: boolean,
  teacherChild: boolean,
  registerNo: string,
  addmissionDate: string,
  leaveDate: string | null,
  classes: number | null,
  arrears?: number,
}

export interface ClassData {
  id: number;
  name: string;
}

export interface Teacher {
  id: number;
  first_name: string;
  last_name: string;
  address: string;
  mobile: string;
  email: string;
  class: number | null;
  training: boolean;
}

export interface TeacherData {
  user_id: string | null;
  firstName: string;
  lastName: string;
  address: string;
  mobile: string;
  email: string;
  classes: number | null;
  training: boolean;
}

export interface Mark {
  id: number;
  first_name: string;
  last_name: string;
  register_no: string;
  classStudent: ClassData;
  performance: {
    gpa: {
      value: string;
      year: string;
      term: string;
      class?: { id: number; name: string } | null;
    } | null;
    average: {
      value: string;
      year: string;
      term: string;
      class?: { id: number; name: string } | null;
    } | null;
  };
}

export interface performance {
  gpa: gpa;
  average: average;
}

export interface gpa {
  value: string;
  year: string;
  term: string;
}

export interface average {
  value: string;
  year: string;
  term: string;
}

export interface MarkData {
  user_id: string | null;
  registerNo: string;
  year: string;
  term: string;
  subject: number | null;
  marks: string;
  classes: number | null;
}

export interface SubjectData {
  id: number;
  subject_id: string;
  name: string;
}

export interface SubjectForm {
  subjectId: string;
  user_id: string | null;
  name: string;
}

export interface MarkRequest {
  searchTerm: string;
  id: number | null;
}

export interface MarkResponse {
  id: number;
  marks: string;
  grade: string;
  term: string;
  year: string;
  class: number | null;
  classMark?: { id: number; name: string } | null;
  subject: SubjectData;
}

export interface GPAHistoryRecord {
  id: number;
  year: string;
  term: string;
  count: string;
  class: number | null;
  classGPA: { id: number; name: string } | null;
}

export interface AverageHistoryRecord {
  id: number;
  year: string;
  term: string;
  count: string;
  class: number | null;
  classAvarage: { id: number; name: string } | null;
}

export interface Classes {
  id: number;
  name: string;
  year: string;
  subjectCount: number;
  studentCount?: number;
  teacher: Teachers;
}

export interface ClassForm {
  name: string;
  user_id: string | null;
  year: string;
  subjectCount: number;
}

export interface Teachers {
  id: number;
  name: string;
}

export interface FeesData {
  id: number;
  class: number | null;
  amount: string;
  service_charge: string | null;
  classFees: ClassData;
}

export interface FeesForm {
  classes: number | null;
  user_id: string | null;
  amount: string;
  service_charge: string | null;
}

export interface PaymentData {
  id: number;
  term: string;
  bill_id: string;
  payed_date: string;
  fees: string;
  discount?: number;
  discounted_amount?: number;
  paid_amount?: string;
  method: string;
  status: string;
  studentTFees: studentTFees;
}

export interface studentTFees {
  id: number;
  first_name: string;
  last_name: string;
  register_no: string;
}

export interface PaymentForm {
  student: number | null;
  registerNo: string;
  user_id: string | null;
  billId: string;
  term: string;
  method: string;
  discount: number;
  discount_type: string;
  payment_type?: string;
  amount_paid?: number;
}

export interface TermConfigData {
  id: number;
  class_id: number;
  terms_count: number;
  term_1_start: string | null;
  term_1_end: string | null;
  term_2_start: string | null;
  term_2_end: string | null;
  term_3_start: string | null;
  term_3_end: string | null;
  classTermConfig: ClassData;
}

export interface TermConfigForm {
  class_id: number | null;
  terms_count: number;
  term_1_start: string | null;
  term_1_end: string | null;
  term_2_start: string | null;
  term_2_end: string | null;
  term_3_start: string | null;
  term_3_end: string | null;
}

export interface PayData {
  id: number;
  first_name: string;
  last_name: string;
  register_no: string;
  religion: string;
  thired_or_upper: boolean;
  teacher_child: boolean;
  class?: number;
  class_name?: string | null;
  arrears?: number;
  feesTStudent: feesTStudent[];
}

export interface feesTStudent {
  id: number;
  term: string;
  bill_id: string;
  payed_date: string;
  fees: number;
  discount?: number;
  discounted_amount?: number;
  paid_amount?: number;
  method: string;
  status: string;
  transactions?: TransactionData[];
}

export interface TransactionData {
  id: number;
  bill_id: string;
  amount_paid: number;
  method: string;
  payed_date: string;
}
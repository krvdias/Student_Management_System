const Students = require('./StudentModel');
const Teachers = require('./TeacherModel');
const Class = require('./ClassModel');
const Subjects = require('./SubjectModel');
const Marks = require('./MarksModel');
const GPA = require('./GPAModel');
const Avarage = require('./AvarageModel');
const Fees = require('./FeesModel');
const StudentFees = require('./StudentFeesModel');
const TermConfig = require('./TermConfigModel');
const PaymentTransaction = require('./PaymentTransactionModel');

//Define Associations
Students.belongsTo(Class, { foreignKey: "class", as: "classStudent"});
Fees.belongsTo(Class, { foreignKey: 'class', as: 'classFees'});
Marks.belongsTo(Students, { foreignKey: 'student', as: 'studentMark'});
Marks.belongsTo(Subjects, { foreignKey: 'subject', as: 'subjectMark'});
Marks.belongsTo(Class, { foreignKey: 'class', as: 'classMark'});
GPA.belongsTo(Students, { foreignKey: 'student', as: 'studentGPA'});
GPA.belongsTo(Class, { foreignKey: 'class', as: 'classGPA'});
Avarage.belongsTo(Students, { foreignKey: 'student', as: 'studentAvarage'});
Avarage.belongsTo(Class, { foreignKey: 'class', as: 'classAvarage'});
Class.belongsTo(Teachers, { foreignKey: 'teacher', as: 'classTeacher'});
StudentFees.belongsTo(Students, { foreignKey: 'student', as: 'studentTFees'});
//StudentFees.belongsTo(Fees, { foreignKey: 'fees', as: 'feesAmount'});

Class.hasMany(Students, { foreignKey: "class", as: "studentClass"});
Students.hasMany(Marks, { foreignKey: "student", as: "markStudent"});
Subjects.hasMany(Marks, { foreignKey: "subject", as: "markSubject"});
Students.hasMany(GPA, { foreignKey: "student", as: "gpaStudent"});
Students.hasMany(Avarage, { foreignKey: "student", as: "avarageStudent"});
//Fees.hasMany(StudentFees, { foreignKey: "fees", as: "amountFees"});

Class.hasOne(Fees, { foreignKey: "class", as: "feesClass"});
Teachers.hasOne(Class, { foreignKey: "teacher", as: "teacherClass"});
Students.hasMany(StudentFees, { foreignKey: "student", as: "feesTStudent"});
Class.hasOne(TermConfig, { foreignKey: "class_id", as: "termConfigClass"});
TermConfig.belongsTo(Class, { foreignKey: "class_id", as: "classTermConfig"});

StudentFees.hasMany(PaymentTransaction, { foreignKey: 'student_fee_id', as: 'transactions' });
PaymentTransaction.belongsTo(StudentFees, { foreignKey: 'student_fee_id', as: 'feeRecord' });

module.exports = {Students, Teachers, Class, Subjects, Marks, GPA, Avarage, Fees, StudentFees, TermConfig, PaymentTransaction};
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const dashboardController = require('../controllers/dashboardController');
const eventController = require('../controllers/eventController');
const studentController = require('../controllers/studentController');
const classController = require('../controllers/classController');
const teacherController = require('../controllers/teacherController');
const markController = require('../controllers/markController');
const subjectController = require('../controllers/subjectController');
const feesController = require('../controllers/feesController');
const paymentController = require('../controllers/paymentController');
const notificationController = require('../controllers/notificationController');
const termConfigController = require('../controllers/termConfigController');
const userManagementController = require('../controllers/userManagementController');

//Auth routes
router.post('/login', authController.login);
router.post('/refreshToken', authController.renewToken);
router.post('/logout', authMiddleware.verifyAdminUser, authController.logout);
router.post('/register', authController.register);
router.post('/requestPasswordReset', authController.requestPasswordReset);
router.post('/verifyOtp', authController.verifyOtp);
router.post('/resetPassword', authController.resetPassword);

//Dashboard summery routes
router.get('/summary', authMiddleware.verifyAdminUser, dashboardController.getSummary);

//Event routes
router.post('/addEvent', authMiddleware.verifyAdminUser, eventController.addEvent);
router.get('/getEvents', authMiddleware.verifyAdminUser, eventController.getEvents);
router.put('/editEvent/:id', authMiddleware.verifyAdminUser, eventController.editEvent);
router.delete('/deleteEvent/:id', authMiddleware.verifyAdminUser, eventController.deleteEvent);

//Student routes
router.post('/addStudent', authMiddleware.verifyAdminUser, studentController.addStudent);
router.post('/fetchStudents', authMiddleware.verifyAdminUser, studentController.fetchStudents);
router.get('/getStudent/:id', authMiddleware.verifyAdminUser, studentController.getStudent);
router.put('/editStudent/:id', authMiddleware.verifyAdminUser, studentController.editStudent);
router.delete('/deleteStudent/:id', authMiddleware.verifyAdminUser, studentController.deleteStudent);

//Class routes
router.post('/addClass', authMiddleware.verifyAdminUser, classController.addClass);
router.post('/searchClass', authMiddleware.verifyAdminUser, classController.searchClass);
router.get('/getClasses', authMiddleware.verifyAdminUser, classController.getClass);
router.put('/editClass/:id', authMiddleware.verifyAdminUser, classController.editClass);
router.delete('/deleteClass/:id', authMiddleware.verifyAdminUser, classController.deleteClass);

//Teacher routes
router.post('/addTeacher', authMiddleware.verifyAdminUser, teacherController.addTeacher);
router.post('/searchTeachers', authMiddleware.verifyAdminUser, teacherController.searchTeacher);
router.put('/editTeacher/:id', authMiddleware.verifyAdminUser, teacherController.editTeacher);
router.delete('/deleteTeacher/:id', authMiddleware.verifyAdminUser, teacherController.deleteTeacher);

//Marks routes
router.post('/addMark', authMiddleware.verifyAdminUser, markController.addMark);
router.post('/addStudentMark/:id', authMiddleware.verifyAdminUser, markController.addStudentMark);
router.post('/markSummery', authMiddleware.verifyAdminUser, markController.fetchMarks);
router.post('/getMarks', authMiddleware.verifyAdminUser, markController.getLatestMarks);
router.post('/getAllMarks', authMiddleware.verifyAdminUser, markController.getAllMarks);
router.put('/editMark/:id', authMiddleware.verifyAdminUser, markController.editMark);
router.delete('/deleteMark/:id', authMiddleware.verifyAdminUser, markController.deleteMark);
router.post('/getGPAHistory/:id', authMiddleware.verifyAdminUser, markController.getGPAHistory);
router.post('/getAverageHistory/:id', authMiddleware.verifyAdminUser, markController.getAverageHistory);

//Subject routes
router.post('/addSubject', authMiddleware.verifyAdminUser, subjectController.addSubject);
router.post('/searchSubject', authMiddleware.verifyAdminUser, subjectController.searchSubject);
router.get('/getSubjects', authMiddleware.verifyAdminUser, subjectController.getSubjects);
router.put('/editsubject/:id', authMiddleware.verifyAdminUser, subjectController.editSubject);
router.delete('/deleteSubject/:id', authMiddleware.verifyAdminUser, subjectController.deleteSubject);

//Fees routes
router.post('/addFees', authMiddleware.verifyAdminUser, feesController.addFees);
router.post('/searchFees', authMiddleware.verifyAdminUser, feesController.searchFees);
router.get('/getFees/:id', authMiddleware.verifyAdminUser, feesController.getFees);
router.put('/editFees/:id', authMiddleware.verifyAdminUser, feesController.editFees);
router.delete('/deleteFees/:id', authMiddleware.verifyAdminUser, feesController.deleteFees);

//Payment routes
router.post('/addPayment', authMiddleware.verifyAdminUser, paymentController.addPayment);
router.post('/searchPayment', authMiddleware.verifyAdminUser, paymentController.searchPayment);
router.get('/getPayment/:id', authMiddleware.verifyAdminUser, paymentController.getStudentPayments);
router.post('/payments/sync', authMiddleware.verifyAdminUser, paymentController.syncPayments);
router.get('/getNextBillId', authMiddleware.verifyAdminUser, paymentController.getNextBillId);

//Notification routes
router.get('/getNotifications/:id', authMiddleware.verifyAdminUser, notificationController.getNotifications);
router.put('/markAllAsRead/:id', authMiddleware.verifyAdminUser, notificationController.markAllAsRead);

//TermConfig routes
router.post('/addTermConfig', authMiddleware.verifyAdminUser, termConfigController.addTermConfig);
router.post('/getTermConfigs', authMiddleware.verifyAdminUser, termConfigController.getTermConfigs);
router.put('/editTermConfig/:id', authMiddleware.verifyAdminUser, termConfigController.editTermConfig);
router.delete('/deleteTermConfig/:id', authMiddleware.verifyAdminUser, termConfigController.deleteTermConfig);

//User Management routes (superadmin only)
router.get('/users', authMiddleware.verifySuperAdmin, userManagementController.getAllAdmins);
router.post('/users/create', authMiddleware.verifySuperAdmin, userManagementController.createAdmin);
router.put('/users/:id/permissions', authMiddleware.verifySuperAdmin, userManagementController.updateAdminPermissions);
router.delete('/users/:id', authMiddleware.verifySuperAdmin, userManagementController.deleteAdmin);

module.exports = router;
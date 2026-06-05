const express = require('express');
const { getHomepage, getABC, getHoidanIT, getCRUD, postCRUD, displayGetCRUD, getEditCRUD, putCRUD, deleteCRUD } = require('../controllers/homeController');
const userController = require("../controllers/userController");
const router = express.Router();
const doctorController = require("../controllers/doctorController");
const patientController = require('../controllers/patientController');
const specialtyController = require('../controllers/specialtyController');
const clinicController = require('../controllers/clinicController');
const handbookController = require("../controllers/handbookController");

let initWebRoutes = (app) => {
    router.get('/', getHomepage);
    router.get('/abc', getABC);
    router.get('/hoidanit', getHoidanIT);
    router.get('/crud', getCRUD);
    router.post('/post-crud', postCRUD);
    router.get('/get-crud', displayGetCRUD);
    router.get('/edit-crud', getEditCRUD);
    router.post('/put-crud', putCRUD);
    router.get('/delete-crud', deleteCRUD);

    router.post('/api/login', userController.handleLogin);
    router.get('/api/get-all-users', userController.handleGetAllUsers);
    router.post('/api/create-new-user', userController.handleCreateNewUser);
    router.put('/api/edit-user', userController.handleEditUser);
    router.delete('/api/delete-user', userController.handleDeleteUser);
    router.get('/api/allcode', userController.getAllCode);

    router.get('/api/top-doctor-home', doctorController.getTopDoctorHome);
    router.get('/api/get-all-doctors', doctorController.getAllDoctors);
    router.post('/api/save-infor-doctors', doctorController.postInforDoctor);
    router.get('/api/get-detail-doctor-by-id', doctorController.getDetailDoctorById);
    router.post('/api/bulk-create-schedule', doctorController.bulkCreateSchedule);
    router.get('/api/get-schedule-doctor-by-date', doctorController.getScheduleByDate);
    router.get('/api/get-extra-infor-doctor-by-id', doctorController.getExtraInforDoctorById);
    router.get('/api/get-profile-doctor-by-id', doctorController.getProfileDoctorById);
    router.post('/api/send-remedy', doctorController.sendRemedy);

    router.get('/api/get-list-patient-for-doctor', patientController.getListPatientForDoctor);
    router.post('/api/patient-book-appointment', patientController.postBookAppointment);
    router.post('/api/verify-book-appointment', patientController.postVerifyBookAppointment);
    router.post('/api/post-cancel-booking', patientController.postCancelBooking);
    router.post('/api/post-create-remedy', patientController.postCreateRemedy);
    router.get('/api/get-history-by-phone', patientController.getHistoryByPhone);

    router.post('/api/create-new-specialty', specialtyController.createSpecialty);
    router.get('/api/get-specialty', specialtyController.getAllSpecialty);
    router.get('/api/get-detail-specialty-by-id', specialtyController.getDetailSpecialtyById);

    router.get('/api/create-new-clinic', clinicController.createClinic);
    router.get('/api/get-clinic', clinicController.getAllClinic);
    router.get('/api/get-detail-clinic-by-id', clinicController.getDetailClinicById);

    router.post('/api/create-new-handbook', handbookController.createHandbook);
    router.get('/api/get-handbook', handbookController.getAllHandbook);
    router.get('/api/get-detail-handbook-by-id', handbookController.getDetailHandbookById);

    return app.use("/", router);
}

module.exports = initWebRoutes; // Export cái hàm này
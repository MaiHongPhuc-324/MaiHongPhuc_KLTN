const patientService = require('../services/patientService');

let postBookAppointment = async (req, res) => {
    try {
        let infor = await patientService.postBookAppointment(req.body);
        return res.status(200).json(infor)
    } catch (e) {
        return res.status(200).json({ errCode: -1, errMessage: 'Error from server' })
    }
}

// MỚI: Controller lấy danh sách bệnh nhân
let getListPatientForDoctor = async (req, res) => {
    try {
        let infor = await patientService.getListPatientForDoctor(req.query.doctorId, req.query.date);
        return res.status(200).json(infor)
    } catch (e) {
        return res.status(200).json({ errCode: -1, errMessage: 'Error from server' })
    }
}

let postVerifyBookAppointment = async (req, res) => {
    try {
        let infor = await patientService.postVerifyBookAppointment(req.body);
        return res.status(200).json(infor)
    } catch (e) {
        return res.status(200).json({ errCode: -1, errMessage: 'Error from server' })
    }
}

let postCancelBooking = async (req, res) => {
    try {
        let info = await patientService.postCancelBooking(req.body);
        return res.status(200).json(info);
    } catch (e) {
        return res.status(200).json({ errCode: -1, errMessage: 'Error từ server' });
    }
};

let postCreateRemedy = async (req, res) => {
    try {
        let info = await patientService.postCreateRemedy(req.body);
        return res.status(200).json(info);
    } catch (e) {
        return res.status(200).json({ errCode: -1, errMessage: 'Lỗi từ Server' });
    }
};

let getHistoryByPhone = async (req, res) => {
    try {
        let info = await patientService.getHistoryByPhone(req.query.phoneNumber);
        return res.status(200).json(info);
    } catch (e) {
        console.log(e);
        return res.status(200).json({
            errCode: -1,
            errMessage: 'Lỗi từ server...'
        });
    }
}
module.exports = {
    postBookAppointment,
    getListPatientForDoctor,
    postVerifyBookAppointment,
    postCancelBooking, postCreateRemedy,
    getHistoryByPhone
}
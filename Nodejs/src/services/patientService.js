const db = require("../models/index");
const { Op } = require('sequelize');

let postBookAppointment = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.doctorId || !data.phoneNumber || !data.fullName || !data.date || !data.timeType) {
                resolve({ errCode: 1, errMessage: 'Thiếu thông tin đăng ký!' });
            } else {
                let user = await db.User.findOrCreate({
                    where: { phoneNumber: data.phoneNumber },
                    defaults: {
                        phoneNumber: data.phoneNumber,
                        firstName: data.fullName,
                        address: data.address,
                        gender: data.selectedGender,
                        roleId: 'R3',
                        birthday: data.birthday
                    }
                });

                if (user && user[0]) {
                    await db.Booking.create({
                        statusId: 'S1', // Mới
                        doctorId: data.doctorId,
                        patientId: user[0].id,
                        date: data.date,
                        timeType: data.timeType,
                        reason: data.reason
                    });
                }
                resolve({ errCode: 0, errMessage: 'Đăng ký thành công!' });
            }
        } catch (e) { reject(e); }
    });
};

// MỚI: Lấy danh sách bệnh nhân cho Admin/Bác sĩ
let getListPatientForDoctor = (doctorId, date) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!doctorId || !date) {
                resolve({ errCode: 1, errMessage: 'Thiếu tham số!' });
            } else {
                let data = await db.Booking.findAll({
                    where: {
                        doctorId: doctorId,
                        date: date,
                        statusId: { [Op.or]: ['S1', 'S2'] } // Lấy cả S1 và S2
                    },
                    include: [
                        {
                            model: db.User, as: 'patientData',
                            attributes: ['email', 'firstName', 'address', 'gender', 'phoneNumber', 'birthday'],
                            include: [
                                { model: db.Allcode, as: 'genderData', attributes: ['valueVi', 'valueEn'] }
                            ]
                        },
                        {
                            model: db.Allcode, as: 'timeTypeDataPatient', attributes: ['valueVi', 'valueEn']
                        }
                    ],
                    raw: false,
                    nest: true
                });
                resolve({ errCode: 0, data: data });
            }
        } catch (e) { reject(e); }
    })
}

// Sửa lại: Admin xác nhận check-in bệnh nhân
let postVerifyBookAppointment = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            // Admin xác nhận dựa trên ID của lịch hẹn
            if (!data.bookingId) {
                resolve({ errCode: 1, errMessage: 'Thiếu ID lịch hẹn!' })
            } else {
                let appointment = await db.Booking.findOne({
                    where: { id: data.bookingId, statusId: 'S1' },
                    raw: false
                })

                if (appointment) {
                    appointment.statusId = 'S2'; // Chuyển sang "Đã xác nhận/Đã đến"
                    await appointment.save();
                    resolve({ errCode: 0, errMessage: 'Xác nhận bệnh nhân đến khám thành công!' })
                } else {
                    resolve({ errCode: 2, errMessage: 'Lịch hẹn không tồn tại hoặc đã xử lý' })
                }
            }
        } catch (e) { reject(e); }
    })
}

let postCancelBooking = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!data.bookingId) {
                resolve({ errCode: 1, errMessage: 'Thiếu ID lịch hẹn!' });
            } else {
                let appointment = await db.Booking.findOne({
                    where: { id: data.bookingId },
                    raw: false // Quan trọng: Để false mới dùng được hàm .save()
                });

                if (appointment) {
                    appointment.statusId = 'S4'; // S4 = Canceled (Đã hủy)
                    await appointment.save();
                    resolve({ errCode: 0, errMessage: 'Hủy lịch hẹn thành công!' });
                } else {
                    resolve({ errCode: 2, errMessage: 'Lịch hẹn không tồn tại!' });
                }
            }
        } catch (e) {
            reject(e);
        }
    });
};

let postCreateRemedy = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            // 1. Tìm lịch hẹn đang ở trạng thái S2
            let appointment = await db.Booking.findOne({
                where: { id: data.bookingId, statusId: 'S2' },
                raw: false
            });

            if (appointment) {
                // Chuyển S2 -> S3
                appointment.statusId = 'S3';
                await appointment.save();

                // 2. Tạo bản ghi Histories (Lưu mô tả, tiền, ảnh đơn thuốc)
                await db.History.create({
                    doctorId: data.doctorId,
                    patientId: data.patientId,
                    description: data.description, // Bao gồm cả tiền và ngày tái khám như đã bàn
                    files: data.imgBase64
                });

                resolve({ errCode: 0, errMessage: 'Lưu hồ sơ và thanh toán hoàn tất!' });
            } else {
                resolve({ errCode: 2, errMessage: 'Lịch hẹn không hợp lệ hoặc đã thanh toán trước đó' });
            }
        } catch (e) {
            console.log(">>> Check error: ", e);
            reject(e);
        }
    });
};

let getHistoryByPhone = (phoneNumber) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (!phoneNumber) {
                resolve({
                    errCode: 1,
                    errMessage: 'Thiếu số điện thoại!'
                });
            } else {
                // 1. Tìm thông tin bệnh nhân theo SĐT (Role R3)
                let patient = await db.User.findOne({
                    where: {
                        phoneNumber: phoneNumber,
                        roleId: 'R3'
                    },
                    // BỔ SUNG: Thêm 'phoneNumber' vào danh sách attributes
                    attributes: ['id', 'firstName', 'lastName', 'address', 'gender', 'phoneNumber'],
                    // BỔ SUNG: Include bảng Allcode để lấy valueVi, valueEn cho giới tính
                    include: [
                        {
                            model: db.Allcode,
                            as: 'genderData', // Đảm bảo tên 'as' này khớp với định nghĩa association trong models/user.js
                            attributes: ['valueEn', 'valueVi']
                        }
                    ],
                    raw: true,
                    nest: true
                });

                if (patient) {
                    // 2. Lấy danh sách lịch sử dựa trên patientId
                    let history = await db.History.findAll({
                        where: { patientId: patient.id },
                        include: [
                            {
                                model: db.User,
                                as: 'doctorDataHistory',
                                attributes: ['firstName', 'lastName']
                            }
                        ],
                        order: [['createdAt', 'DESC']], // Lần khám mới nhất lên đầu
                        raw: true,
                        nest: true
                    });

                    resolve({
                        errCode: 0,
                        data: {
                            patientInfo: patient,
                            history: history
                        }
                    });
                } else {
                    resolve({
                        errCode: 2,
                        errMessage: 'Số điện thoại này chưa có hồ sơ trên hệ thống!'
                    });
                }
            }
        } catch (e) {
            reject(e);
        }
    });
}

module.exports = {
    postBookAppointment,
    getListPatientForDoctor,
    postVerifyBookAppointment,
    postCancelBooking, postCreateRemedy,
    getHistoryByPhone
};
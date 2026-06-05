import React, { Component } from "react";
import { connect } from "react-redux";
import './ManagePatient.scss';
import { FormattedMessage } from "react-intl";
import DatePicker from "../../../components/Input/DatePicker";
import { getAllDoctors, getAllPatientForDoctor, postVerifyBookAppointment, postCancelBooking, postSendRemedy, postCreateRemedy } from "../../../services/userService";
import Select from 'react-select';
import moment from 'moment';
import { toast } from "react-toastify";
import RemedyModal from './RemedyModal';
import { LANGUAGES } from "../../../utils";
import Swal from 'sweetalert2';

class ManagePatient extends Component {
    constructor(props) {
        super(props);
        this.state = {
            currentDate: moment(new Date()).startOf('day').valueOf(),
            dataPatient: [],
            listDoctors: [],
            selectedDoctor: {},
            isOpenRemedyModal: false,
            dataModal: {}
        }
    }

    async componentDidMount() {
        let { user } = this.props;

        if (user && user.roleId === 'R2') {
            // 1. NẾU LÀ BÁC SĨ: Tự động chạy hàm lấy danh sách bệnh nhân luôn
            await this.getDataPatient();
        } else {
            // 2. NẾU LÀ ADMIN: Load danh sách bác sĩ đổ vào ô Select như cũ
            this.loadDoctors();
        }
    }
    // Tách hàm load doctor để có thể gọi lại khi đổi ngôn ngữ nếu cần
    loadDoctors = async () => {
        let res = await getAllDoctors();
        if (res && res.errCode === 0) {
            let dataSelect = this.buildDataInputSelect(res.data);
            this.setState({
                listDoctors: dataSelect,
                allDoctorsRaw: res.data // Mẹo: Lưu thêm mảng data gốc để xử lý khi đổi ngôn ngữ VI/EN
            });
        }
    }

    componentDidUpdate(prevProps, prevState) {
        // Xử lý chuyển đổi ngôn ngữ VI/EN: Khi bấm nút đổi tiếng Anh/Việt, ô Select tự động dịch lại tên Bác sĩ
        if (prevProps.language !== this.props.language) {
            if (this.state.allDoctorsRaw && this.state.allDoctorsRaw.length > 0) {
                let dataSelect = this.buildDataInputSelect(this.state.allDoctorsRaw);
                this.setState({
                    listDoctors: dataSelect
                });
            }
        }
    }

    buildDataInputSelect = (inputData) => {
        let result = [];
        let { language } = this.props;
        if (inputData && inputData.length > 0) {
            inputData.map((item, index) => {
                let object = {};
                // Định dạng hiển thị tên theo chuẩn Vi (Họ Trước Tên Sau) hoặc En (Tên Trước Họ Sau)
                let labelVi = `${item.lastName} ${item.firstName}`;
                let labelEn = `${item.firstName} ${item.lastName}`;
                object.label = language === LANGUAGES.VI ? labelVi : labelEn;
                object.value = item.id;
                result.push(object);
            });
        }
        return result;
    }

    handleChangeSelect = async (selectedDoctor) => {
        this.setState({ selectedDoctor }, () => {
            this.getDataPatient();
        });
    };

    getDataPatient = async () => {
        let { selectedDoctor, currentDate } = this.state;
        let { user } = this.props;

        // Tự động kiểm tra quyền: Nếu là bác sĩ thì lấy user.id, nếu là Admin thì lấy từ ô Select
        let isDoctor = user && user.roleId === 'R2';
        let doctorId = isDoctor ? user.id : (selectedDoctor && selectedDoctor.value);

        // Chỉ gọi API khi đã xác định được doctorId (Bác sĩ tự có, Admin chọn mới có)
        if (doctorId) {
            let formatedDate = moment(currentDate).startOf('day').valueOf();

            let res = await getAllPatientForDoctor({
                doctorId: doctorId,
                date: formatedDate
            });

            if (res && res.errCode === 0) {
                this.setState({ dataPatient: res.data });
            }
        } else {
            // Nếu Admin chưa chọn bác sĩ nào thì reset danh sách bệnh nhân về rỗng
            this.setState({ dataPatient: [] });
        }
    }

    doVerifyPatient = async (item) => {
        let { language } = this.props;

        try {
            // Chỉ cần truyền đúng bookingId theo yêu cầu của Backend
            let res = await postVerifyBookAppointment({
                bookingId: item.id // <-- Truyền ID của lịch khám ở đây
            });

            // Kiểm tra kết quả từ DB trả về
            if (res && res.errCode === 0) {
                // Báo thành công
                toast.success(language === LANGUAGES.VI ? "Đã xác nhận bệnh nhân có mặt!" : "Patient verified successfully!");

                // Tải lại danh sách: Lúc này DB đã là S2, React sẽ tự động đổi nút thành "Hoàn tất & Thu tiền"
                await this.getDataPatient();
            } else {
                // Báo lỗi chi tiết từ Backend trả về
                toast.error(res.errMessage ? res.errMessage : "Failed to update status!");
            }

        } catch (error) {
            console.error("Lỗi xác nhận bệnh nhân:", error);
            toast.error(language === LANGUAGES.VI ? "Có lỗi xảy ra khi gọi API!" : "An API error occurred!");
        }
    }
    handleOnChangeDatePicker = (date) => {
        this.setState({
            currentDate: date[0]
        }, async () => {
            await this.getDataPatient();
        });
    }

    handleBtnVerify = (item) => {
        Swal.fire({
            title: 'Xác nhận lịch khám?',
            text: `Xác nhận bệnh nhân ${item.patientData.firstName} đã có mặt tại phòng khám?`,
            icon: 'info',
            showCancelButton: true,
            confirmButtonText: 'Xác nhận',
            confirmButtonColor: '#ffc107',
        }).then((result) => {
            if (result.isConfirmed) {

                this.doVerifyPatient(item);
            }
        })
    }
    handleBtnConfirm = (item) => {
        let { language } = this.props;

        // Console log để bạn kiểm tra thử dữ liệu có bị mất không (F12 để xem)
        console.log('Check item data:', item);

        Swal.fire({
            title: language === LANGUAGES.VI ? 'Tiến hành hoàn tất?' : 'Proceed to complete?',
            text: language === LANGUAGES.VI
                ? `Bạn chuẩn bị lập hóa đơn cho bệnh nhân: ${item.patientData.firstName}`
                : `Preparing invoice for: ${item.patientData.firstName}`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#28a745',
            cancelButtonColor: '#6c757d',
            confirmButtonText: language === LANGUAGES.VI ? 'Đúng, tiếp tục!' : 'Yes, proceed!',
            cancelButtonText: language === LANGUAGES.VI ? 'Xem lại' : 'Review',
            reverseButtons: true,
        }).then((result) => {
            if (result.isConfirmed) {
                // QUAN TRỌNG: Cập nhật state với đầy đủ thông tin RemedyModal cần
                this.setState({
                    isOpenRemedyModal: true,
                    dataModal: {
                        ...item, // Giữ lại toàn bộ data cũ
                        email: item.patientData.email, // Lấy email từ nested object
                        patientName: item.patientData.firstName, // Map lại tên để Modal hiển thị được
                        phoneNumber: item.patientData.phoneNumber // Lấy SĐT nếu có
                    }
                });
            }
        })
    }

    handleBtnCancel = (item) => {
        Swal.fire({
            title: 'Xác nhận hủy?',
            text: `Bạn có chắc chắn muốn HỦY lịch khám của bệnh nhân ${item.patientData.firstName} không?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Đồng ý, hủy nó!',
            cancelButtonText: 'Không, giữ lại',
            reverseButtons: true, // Đảo vị trí nút để nút Hủy bên trái, Đồng ý bên phải cho thuận tay
            customClass: {
                popup: 'custom-swal-popup',
                title: 'custom-swal-title',
                confirmButton: 'custom-swal-confirm',
                cancelButton: 'custom-swal-cancel'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                // Gọi API hoặc xử lý logic hủy lịch ở đây
                this.handleActionCancel(item); // Ví dụ hàm xử lý của bạn

                // Thông báo thành công sau khi hủy
                Swal.fire(
                    'Đã hủy!',
                    'Lịch khám đã được hủy thành công.',
                    'success'
                )
            }
        })
    }
    // Hàm gọi API để hủy lịch khám
    handleActionCancel = async (item) => {
        let { language } = this.props;

        try {
            // Đã đổi 'id' thành 'bookingId' để Backend hiểu được ID lịch hẹn
            let res = await postCancelBooking({
                bookingId: item.id,
                doctorId: item.doctorId,
                patientId: item.patientId,
                timeType: item.timeType,
                date: item.date
            });

            if (res && res.errCode === 0) {
                // Báo thành công thật sự từ server
                toast.success(language === LANGUAGES.VI ? "Đã hủy lịch khám thành công!" : "Booking cancelled successfully!");

                // Load lại danh sách bệnh nhân để bảng tự động mất dòng vừa hủy
                await this.getDataPatient();
            } else {
                // Báo lỗi từ phía Backend (nếu có)
                toast.error(res.errMessage ? res.errMessage : "Lỗi khi hủy lịch khám!");
            }
        } catch (error) {
            console.error("Lỗi hủy bệnh nhân:", error);
            toast.error(language === LANGUAGES.VI ? "Có lỗi xảy ra khi gọi API!" : "An API error occurred!");
        }
    }
    closeRemedyModal = () => {
        this.setState({ isOpenRemedyModal: false, dataModal: {} })
    }

    sendRemedy = async (dataFromModal) => {
        console.log(">>> KIỂM TRA DỮ LIỆU TRƯỚC KHI GỬI LÊN NODE.JS:", dataFromModal);
        let res = await postSendRemedy({
            doctorId: dataFromModal.doctorId,
            patientId: dataFromModal.patientId,
            timeType: dataFromModal.timeType,
            patientName: dataFromModal.patientName,
            language: this.props.language,

            description: dataFromModal.description,
            nextDate: dataFromModal.nextDate,
            amount: dataFromModal.amount,
            roleId: dataFromModal.roleId
        });

        if (res && res.errCode === 0) {
            toast.success("Lưu hồ sơ thành công!");
            this.closeRemedyModal();
            await this.getDataPatient(); // Load lại danh sách
        } else {
            toast.error("Lưu hồ sơ thất bại!");
            console.log("Lỗi gửi remedy:", res);
        }
    }
    render() {
        let { dataPatient, listDoctors, selectedDoctor } = this.state;
        let { language } = this.props;
        let { user } = this.props;
        let isDoctor = user && user.roleId === 'R2';

        return (
            <div className="manage-patient-container">
                <div className="manage-patient-title">
                    <FormattedMessage id="manage-patient.title" defaultMessage="QUẢN LÝ BỆNH NHÂN KHÁM BỆNH" />
                </div>

                <div className="manage-patient-body row shadow-sm bg-white rounded p-4 mb-4">
                    {isDoctor ? (
                        /* Giao diện dành riêng cho BÁC SĨ: Ẩn Select, hiện tên bác sĩ căn đều cực đẹp */
                        <div className="col-8 d-flex align-items-end pb-2">
                            <h4 className="fw-bold mb-0" style={{ color: '#1e3a8a', borderLeft: '4px solid #2563eb', paddingLeft: '12px' }}>
                                {language === LANGUAGES.VI ? 'Bác sĩ: ' : 'Doctor: '}
                                {user && user.lastName} {user && user.firstName}
                            </h4>
                        </div>
                    ) : (
                        /* Giao diện dành cho ADMIN: Hiện ô chọn bác sĩ như cũ */
                        <div className="col-4 form-group">
                            <label className="fw-bold text-secondary">
                                <FormattedMessage id="manage-patient.choose-doctor" defaultMessage="Chọn bác sĩ" />
                            </label>
                            <Select
                                value={selectedDoctor}
                                onChange={this.handleChangeSelect}
                                options={listDoctors}
                                placeholder={language === LANGUAGES.VI ? "Chọn bác sĩ..." : "Choose doctor..."}
                                className="custom-select-ui"
                            />
                        </div>
                    )}

                    {/* Ô chọn ngày khám giữ nguyên vị trí col-4 bên phải */}
                    <div className="col-4 form-group">
                        <label className="fw-bold text-secondary">
                            <FormattedMessage id="manage-patient.choose-date" defaultMessage="Chọn ngày khám" />
                        </label>
                        <DatePicker
                            onChange={this.handleOnChangeDatePicker}
                            className="form-control custom-datepicker"
                            value={this.state.currentDate}
                        />
                    </div>
                </div>

                <div className="row">
                    <div className="col-12">
                        {/* Thêm class table-manage-patient vào đây */}
                        <table className="table-manage-patient">
                            <thead>
                                <tr>
                                    <th>STT</th>
                                    <th><FormattedMessage id="manage-patient.time" defaultMessage="Thời gian" /></th>
                                    <th><FormattedMessage id="manage-patient.fullname" defaultMessage="Họ và tên" /></th>
                                    <th><FormattedMessage id="manage-patient.address" defaultMessage="Địa chỉ" /></th>
                                    <th><FormattedMessage id="manage-patient.gender" defaultMessage="Giới tính" /></th>
                                    <th style={{ textAlign: 'center' }}><FormattedMessage id="manage-patient.actions" defaultMessage="Thao tác" /></th>
                                </tr>
                            </thead>
                            <tbody>
                                {dataPatient && dataPatient.length > 0 ?
                                    dataPatient.map((item, index) => {
                                        let gender = language === LANGUAGES.VI ? item.patientData.genderData.valueVi : item.patientData.genderData.valueEn;
                                        let time = language === LANGUAGES.VI ? item.timeTypeDataPatient.valueVi : item.timeTypeDataPatient.valueEn;
                                        return (
                                            <tr key={index}>
                                                <td>{index + 1}</td>
                                                <td>{time}</td>
                                                <td className="fw-bold" style={{ color: '#2563eb' }}>{item.patientData.firstName}</td>
                                                <td>{item.patientData.address}</td>
                                                <td>{gender}</td>
                                                <td style={{ textAlign: 'center' }}>
                                                    {item.statusId === 'S1' ?
                                                        <div className="d-flex justify-content-center gap-2">
                                                            <button className="btn-action btn-confirm" onClick={() => this.handleBtnVerify(item)}>
                                                                {language === LANGUAGES.VI ? 'Xác nhận' : 'Verify'}
                                                            </button>
                                                            <button
                                                                className="btn-action btn-cancel"
                                                                onClick={() => this.handleBtnCancel(item)}
                                                            >
                                                                {language === LANGUAGES.VI ? 'Hủy' : 'Cancel'}
                                                            </button>
                                                        </div>
                                                        :
                                                        <button className="btn-action btn-remedy" onClick={() => this.handleBtnConfirm(item)}>
                                                            <i className="fas fa-file-invoice-dollar mr-2"></i>
                                                            {/* Đổi chữ của nút tùy theo Role */}
                                                            {isDoctor
                                                                ? (language === LANGUAGES.VI ? 'Hoàn tất khám' : 'Complete Exam')
                                                                : (language === LANGUAGES.VI ? 'Hoàn tất & Thu tiền' : 'Complete & Collect')
                                                            }
                                                        </button>
                                                    }
                                                </td>
                                            </tr>
                                        )
                                    })
                                    : <tr><td colSpan="6" style={{ textAlign: "center", padding: '30px', color: '#94a3b8' }}>
                                        {language === LANGUAGES.VI ? 'Hiện chưa có bệnh nhân nào đặt lịch.' : 'No patients scheduled.'}
                                    </td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                <RemedyModal
                    isOpenModal={this.state.isOpenRemedyModal}
                    dataModal={this.state.dataModal}
                    closeRemedyModal={this.closeRemedyModal}
                    handleSaveRemedy={this.sendRemedy}
                    roleId={user ? user.roleId : ''}
                />
            </div>
        );
    }
}

const mapStateToProps = state => ({
    language: state.app.language,
    user: state.user.userInfo,
});
const mapDispatchToProps = dispatch => { return {}; };
export default connect(mapStateToProps)(ManagePatient);
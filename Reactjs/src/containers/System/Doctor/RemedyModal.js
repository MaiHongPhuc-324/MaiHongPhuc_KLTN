import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Modal, ModalHeader, ModalBody, ModalFooter } from 'reactstrap';
import CommonUtils from '../../../utils/CommonUtils';
import DatePicker from '../../../components/Input/DatePicker';
import { postCreateRemedy } from '../../../services/userService';
import moment from 'moment';
import './RemedyModal.scss';
import Swal from 'sweetalert2';
import { toast } from "react-toastify";

class RemedyModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            description: '',
            nextDate: '',
            amount: ''
        }
    }

    componentDidUpdate(prevProps, prevState, snapshot) {
        if (prevProps.dataModal !== this.props.dataModal) {
            this.setState({
                email: this.props.dataModal.email,

                // NẾU LÀ ADMIN THÌ LẤY LẠI TOA THUỐC (REASON) CỦA BÁC SĨ ĐỂ HIỂN THỊ
                description: this.props.roleId === 'R1' ? this.props.dataModal.reason : '',

                nextDate: '',
                amount: ''
            });
        }
    }

    handleOnChangeInput = (event, id) => {
        let value = event.target.value;
        let stateCopy = { ...this.state };
        stateCopy[id] = value;
        this.setState({ ...stateCopy });
    }

    handleOnChangeDatePicker = (date) => {
        this.setState({
            nextDate: date[0]
        })
    }

    handleValidateAndSave = () => {
        let { roleId, dataModal } = this.props;
        let { description, nextDate, amount } = this.state;

        // 1. Kiểm tra nếu là Admin thì bắt buộc nhập tiền
        if (roleId === 'R1' && !amount) {
            alert("Vui lòng nhập số tiền đã thu!");
            return;
        }

        // 2. Lấy tên bệnh nhân
        let finalPatientName = dataModal.patientName ? dataModal.patientName : (dataModal.patientData ? dataModal.patientData.firstName : '');

        // Kiểm tra dữ liệu bắt buộc (ĐÃ BỎ KIỂM TRA EMAIL)
        if (!dataModal.doctorId || !dataModal.patientId || !dataModal.timeType || !roleId) {
            alert("Lỗi dữ liệu Frontend: Không đủ thông tin định danh bệnh nhân!");
            return;
        }

        // 3. Gói dữ liệu gửi ra Component Cha (KHÔNG GỬI EMAIL NỮA)
        this.props.handleSaveRemedy({
            doctorId: dataModal.doctorId,
            patientId: dataModal.patientId,
            timeType: dataModal.timeType,
            patientName: finalPatientName,

            description: description,
            nextDate: nextDate,
            amount: amount,
            roleId: roleId
        });
    }
    // Ví dụ trong hàm handleSaveRemedy hoặc hàm xác nhận của bạn
    // Hàm này chạy khi bấm nút "Hoàn Tất & Lưu" ở Modal
    handleSaveRemedy = async (dataFromModal) => {
        // 1. Lấy thông tin bệnh nhân đang được chọn (thường bạn lưu trong state khi bấm nút "Hoàn tất & Thu tiền")
        let { dataModal } = this.state;

        try {
            // 2. GỌI API VÀ TRUYỀN ĐỦ THÔNG TIN
            let res = await postCreateRemedy({
                // Thông tin từ input của Modal (Toa thuốc, tiền, ngày hẹn)
                description: dataFromModal.description,
                amount: dataFromModal.amount,
                nextDate: dataFromModal.nextDate,
                imgBase64: dataFromModal.imgBase64, // Nếu có ảnh

                // Thông tin định danh bắt buộc (Lấy từ dữ liệu dòng bệnh nhân được chọn)
                bookingId: dataModal.id,        // ID của lịch khám (Quan trọng nhất)
                doctorId: dataModal.doctorId,   // ID của Bác sĩ
                patientId: dataModal.patientId  // ID của Bệnh nhân
            });

            if (res && res.errCode === 0) {
                toast.success("Lưu hồ sơ và thanh toán hoàn tất!");
                // Đóng modal
                this.closeRemedyModal();
                // Tải lại danh sách bệnh nhân
                await this.getDataPatient();
            } else {
                toast.error(res.errMessage ? res.errMessage : "Lỗi lưu hồ sơ!");
            }
        } catch (e) {
            console.error("Lỗi từ server:", e);
            toast.error("Có lỗi xảy ra, không thể lưu hồ sơ!");
        }
    }

    render() {
        let { isOpenModal, closeRemedyModal, dataModal, roleId } = this.props;

        // Khai báo biến kiểm tra role
        let isDoctor = roleId === 'R2';
        let isAdmin = roleId === 'R1';

        return (
            <Modal
                isOpen={isOpenModal}
                toggle={closeRemedyModal}
                className="custom-medical-modal"
                size="lg"
                centered
            >
                <ModalHeader toggle={closeRemedyModal} className="custom-modal-header">
                    {/* Đổi tiêu đề Modal tùy theo người mở */}
                    {isDoctor ? 'Hồ Sơ Khám Bệnh' : 'Lưu Hồ Sơ & Thu Phí Khám Bệnh'}
                </ModalHeader>

                <ModalBody className="custom-modal-body p-4">
                    <div className="row">
                        <div className="col-6 form-group">
                            <label>Tên bệnh nhân:</label>
                            <input
                                type="text"
                                className="form-control custom-input"
                                value={dataModal.patientName ? dataModal.patientName : ''}
                                disabled
                            />
                        </div>
                        <div className="col-6 form-group">
                            <label>Số điện thoại:</label>
                            <input
                                type="text"
                                className="form-control custom-input"
                                value={dataModal.phoneNumber ? dataModal.phoneNumber : ''}
                                disabled
                            />
                        </div>

                        <div className="col-12 form-group mt-3">
                            <label>Ghi chú khám bệnh / Toa thuốc từ Bác sĩ:</label>
                            <textarea
                                className="form-control custom-input"
                                rows="4"
                                placeholder={isDoctor ? "Nhập chẩn đoán hoặc ghi chú đơn thuốc vào đây..." : "Bác sĩ chưa nhập ghi chú..."}
                                value={this.state.description}
                                onChange={(event) => this.setState({ description: event.target.value })}
                                disabled={isAdmin} // NẾU LÀ ADMIN THÌ KHÓA LẠI KHÔNG CHO SỬA
                            ></textarea>
                        </div>

                        {/* Ô SỐ TIỀN THU: CHỈ HIỂN THỊ NẾU LÀ ADMIN */}
                        {isAdmin && (
                            <div className="col-6 form-group mt-3">
                                <label className="text-danger fw-bold">Số tiền đã thu (VNĐ):</label>
                                <input
                                    type="text"
                                    className="form-control custom-input input-highlight border-danger"
                                    placeholder="Ví dụ: 150.000"
                                    value={this.state.amount}
                                    onChange={(event) => this.setState({ amount: event.target.value })}
                                />
                            </div>
                        )}

                        {/* Ô NGÀY TÁI KHÁM: Chỉnh giao diện linh hoạt dựa theo Role */}
                        <div className={isAdmin ? "col-6 form-group mt-3" : "col-12 form-group mt-3"}>
                            <label>Hẹn ngày tái khám (Nếu có):</label>
                            <input
                                type="date"
                                className="form-control custom-input"
                                value={this.state.nextDate}
                                onChange={(event) => this.setState({ nextDate: event.target.value })}
                                disabled={isAdmin} // NẾU LÀ ADMIN THÌ KHÓA LẠI KHÔNG CHO SỬA
                            />
                        </div>
                    </div>
                </ModalBody>

                <ModalFooter className="custom-modal-footer">
                    <button className="btn-cancel-custom" onClick={closeRemedyModal}>
                        Đóng
                    </button>
                    <button
                        className="btn-save-custom"
                        onClick={() => this.handleValidateAndSave()}
                    >
                        {/* Đổi text nút bấm */}
                        <i className="fas fa-save"></i> {isDoctor ? 'Hoàn Tất Khám' : 'Hoàn Tất & Lưu'}
                    </button>
                </ModalFooter>
            </Modal>
        );
    }
}
const mapStateToProps = state => { return {}; };
const mapDispatchToProps = dispatch => { return {}; };
export default connect(mapStateToProps, mapDispatchToProps)(RemedyModal);
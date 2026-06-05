import React, { Component } from 'react';
import { connect } from "react-redux";
import './PatientHistory.scss';
import { getHistoryByPhone } from '../../../services/userService';
import moment from 'moment';
import { toast } from 'react-toastify';
import { LANGUAGES } from '../../../utils'; // Đảm bảo bạn có import các hằng số ngôn ngữ

class PatientHistory extends Component {
    constructor(props) {
        super(props);
        this.state = {
            phoneNumber: '',
            patientInfo: {},
            historyList: [],
            isSearched: false
        }
    }

    handleSearch = async () => {
        let { language } = this.props;
        if (!this.state.phoneNumber) {
            let msg = language === LANGUAGES.VI ? "Vui lòng nhập số điện thoại!" : "Please enter phone number!";
            toast.error(msg);
            return;
        }

        let res = await getHistoryByPhone(this.state.phoneNumber);
        if (res && res.errCode === 0) {
            this.setState({
                patientInfo: res.data.patientInfo,
                historyList: res.data.history,
                isSearched: true
            });
        } else {
            // Hiển thị lỗi từ backend hoặc thông báo mặc định
            toast.warn(res.errMessage);
            this.setState({
                patientInfo: {},
                historyList: [],
                isSearched: true
            });
        }
    }

    render() {
        let { patientInfo, historyList, isSearched, phoneNumber } = this.state;
        let { language } = this.props;

        return (
            <div className="patient-history-container p-4">
                <div className="title text-center mb-4" >
                    {language === LANGUAGES.VI ? 'Tra cứu lịch sử khám bệnh' : 'Search Medical History'}
                </div>

                <div className="row mb-4 justify-content-center">
                    <div className="col-5">
                        <div className="input-group">
                            <input
                                type="text" className="form-control"
                                placeholder={language === LANGUAGES.VI ? "Nhập số điện thoại bệnh nhân..." : "Enter patient phone number..."}
                                value={phoneNumber}
                                onChange={(e) => this.setState({ phoneNumber: e.target.value })}
                                onKeyPress={(e) => e.key === 'Enter' && this.handleSearch()}
                            />
                            <div className="input-group-append">
                                <button className="btn btn-primary" onClick={() => this.handleSearch()}>
                                    <i className="fas fa-search"></i> {language === LANGUAGES.VI ? 'Tìm kiếm' : 'Search'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {isSearched && patientInfo && patientInfo.id && (
                    <div className="patient-info-section border p-3 mb-4 bg-light">
                        <h5><i className="fas fa-user-circle"></i> {language === LANGUAGES.VI ? 'Thông tin bệnh nhân:' : 'Patient Information:'}</h5>
                        <div className="row">
                            <div className="col-4">
                                <b>{language === LANGUAGES.VI ? 'Họ tên:' : 'Full Name:'}</b> {patientInfo.lastName} {patientInfo.firstName}
                            </div>
                            <div className="col-4">
                                <b>{language === LANGUAGES.VI ? 'Giới tính:' : 'Gender:'}</b> {language === LANGUAGES.VI ? patientInfo.genderData?.valueVi : patientInfo.genderData?.valueEn}
                            </div>
                            <div className="col-4">
                                <b>{language === LANGUAGES.VI ? 'Số điện thoại:' : 'Phone:'}</b> {patientInfo.phoneNumber || phoneNumber}
                            </div>
                            <div className="col-12">
                                <b>{language === LANGUAGES.VI ? 'Địa chỉ:' : 'Address:'}</b> {patientInfo.address}
                            </div>
                        </div>
                    </div>
                )}

                <div className="table-history">
                    <table className="table table-hover table-bordered shadow-sm">
                        <thead className="thead-dark">
                            <tr>
                                <th>{language === LANGUAGES.VI ? 'STT' : 'No.'}</th>
                                <th>{language === LANGUAGES.VI ? 'Ngày giờ khám' : 'Date & Time'}</th>
                                <th>{language === LANGUAGES.VI ? 'Bác sĩ khám' : 'Doctor'}</th>
                                <th>{language === LANGUAGES.VI ? 'Nội dung / Chẩn đoán / Toa thuốc' : 'Content / Diagnosis / Prescription'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {historyList && historyList.length > 0 ? (
                                historyList.map((item, index) => (
                                    <tr key={index}>
                                        <td>{index + 1}</td>
                                        <td>{moment(item.createdAt).format('DD/MM/YYYY HH:mm')}</td>
                                        <td>{item.doctorDataHistory?.lastName} {item.doctorDataHistory?.firstName}</td>
                                        <td style={{ whiteSpace: 'pre-wrap' }}>{item.description}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="text-center text-muted">
                                        {isSearched
                                            ? (language === LANGUAGES.VI ? "Không có dữ liệu lịch sử khám bệnh." : "No medical history found.")
                                            : (language === LANGUAGES.VI ? "Vui lòng nhập SĐT để tra cứu." : "Please enter phone number to search.")
                                        }
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }
}

const mapStateToProps = state => ({
    language: state.app.language
});

const mapDispatchToProps = dispatch => { return {}; };

export default connect(mapStateToProps, mapDispatchToProps)(PatientHistory);
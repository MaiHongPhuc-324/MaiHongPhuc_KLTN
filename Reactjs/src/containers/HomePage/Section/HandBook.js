import React, { Component } from 'react';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';
import Slider from 'react-slick';
import { getAllHandbook } from '../../../services/userService'; // Import hàm gọi API
import { withRouter } from 'react-router-dom'; // Thêm để dùng được chuyển trang history.push
import './HandBook.scss';

class HandBook extends Component {
    constructor(props) {
        super(props);
        this.state = {
            dataHandbooks: []
        }
    }

    // Hàm tự động chạy khi component được nạp để gọi API lấy dữ liệu từ Backend
    async componentDidMount() {
        let res = await getAllHandbook();
        if (res && res.errCode === 0) {
            this.setState({
                dataHandbooks: res.data ? res.data : []
            })
        }
    }

    // Hàm xử lý khi người dùng click vào một bài viết cẩm nang
    handleViewDetailHandbook = (handbook) => {
        if (this.props.history) {
            this.props.history.push(`/detail-handbook/${handbook.id}`);
        }
    }

    render() {
        let { dataHandbooks } = this.state;

        return (
            <div className="section-share section-handbook">
                <div className="section-container">
                    <div className="section-header">
                        <span className="title-section">Cẩm nang</span>
                        <button className="btn-section">Xem thêm</button>
                    </div>
                    <div className="section-body">
                        <Slider {...this.props.settings}>
                            {dataHandbooks && dataHandbooks.length > 0 &&
                                dataHandbooks.map((item, index) => {
                                    return (
                                        <div
                                            className="section-customize handbook-child"
                                            key={index}
                                            onClick={() => this.handleViewDetailHandbook(item)}
                                        >
                                            {/* Đổ ảnh nền Base64 từ Database lên style */}
                                            <div
                                                className="bg-image section-handbook"
                                                style={{ backgroundImage: `url(${item.image})` }}
                                            />
                                            <div className="handbook-name">{item.name}</div>
                                        </div>
                                    )
                                })
                            }
                        </Slider>
                    </div>
                </div>
            </div>
        )
    }
}

const mapStateToProps = state => {
    return {
        isLoggedIn: state.user.isLoggedIn,
        language: state.app.language
    };
};

const mapDispatchToProps = dispatch => {
    return {
    };
};

// Bọc withRouter ở ngoài cùng để kích hoạt tính năng điều hướng điều hướng trang (history.push)
export default withRouter(connect(mapStateToProps, mapDispatchToProps)(HandBook));
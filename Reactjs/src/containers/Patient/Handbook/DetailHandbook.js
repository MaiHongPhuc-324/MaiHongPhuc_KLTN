import React, { Component } from 'react';
import { connect } from "react-redux";
import './DetailHandbook.scss';
import HomeHeader from '../../HomePage/HomeHeader'; // Header trang chủ
import { getDetailHandbookById } from '../../../services/userService';
import _ from 'lodash';

class DetailHandbook extends Component {
    constructor(props) {
        super(props);
        this.state = {
            dataDetailHandbook: {}
        }
    }

    async componentDidMount() {
        if (this.props.match && this.props.match.params && this.props.match.params.id) {
            let id = this.props.match.params.id;

            let res = await getDetailHandbookById({
                id: id
            });

            if (res && res.errCode === 0) {
                this.setState({
                    dataDetailHandbook: res.data
                })
            }
        }
    }

    render() {
        let { dataDetailHandbook } = this.state;
        return (
            <div className="detail-handbook-container">
                {/* Header trang cho bệnh nhân */}
                <HomeHeader />

                <div className="detail-handbook-body">
                    {/* Phần Banner/Tiêu đề bài viết */}
                    <div className="handbook-header">
                        {dataDetailHandbook && !_.isEmpty(dataDetailHandbook) &&
                            <div className="title-handbook">{dataDetailHandbook.name}</div>
                        }
                    </div>

                    {/* Nội dung bài viết */}
                    <div className="handbook-content">
                        {dataDetailHandbook && !_.isEmpty(dataDetailHandbook) &&
                            <div dangerouslySetInnerHTML={{ __html: dataDetailHandbook.descriptionHTML }}>
                                {/* Render HTML từ Markdown Editor */}
                            </div>
                        }
                    </div>
                </div>
            </div>
        );
    }
}

const mapStateToProps = state => {
    return {
        language: state.app.language
    };
};

export default connect(mapStateToProps, null)(DetailHandbook);
import React, { Component } from 'react';
import { connect } from "react-redux";
import './ManageHandbook.scss';
import MarkdownIt from 'markdown-it';
import MdEditor from 'react-markdown-editor-lite';
import 'react-markdown-editor-lite/lib/index.css';
import { CommonUtils } from '../../../utils';
import { createNewHandbook } from '../../../services/userService'; // Giả định bạn sẽ tạo hàm này
import { toast } from 'react-toastify';

const mdParser = new MarkdownIt();

class ManageHandbook extends Component {
    constructor(props) {
        super(props);
        this.state = {
            name: '',
            imageBase64: '',
            descriptionHTML: '',
            descriptionMarkdown: '',
        }
    }

    handleOnChangeInput = (event, id) => {
        let stateCopy = { ...this.state };
        stateCopy[id] = event.target.value;
        this.setState({ ...stateCopy });
    }

    handleEditorChange = ({ html, text }) => {
        this.setState({
            descriptionHTML: html,
            descriptionMarkdown: text,
        })
    }

    handleOnChangeImage = async (event) => {
        let data = event.target.files;
        let file = data[0];
        if (file) {
            let base64 = await CommonUtils.getBase64(file);
            this.setState({ imageBase64: base64 })
        }
    }

    handleSaveHandbook = async () => {
        let res = await createNewHandbook(this.state);
        if (res && res.errCode === 0) {
            toast.success("Thêm cẩm nang thành công!");
            this.setState({
                name: '', imageBase64: '', descriptionHTML: '', descriptionMarkdown: ''
            });
        } else {
            toast.error("Lỗi khi thêm cẩm nang...");
        }
    }

    render() {
        return (
            <div className="manage-handbook-container">
                <div className="ms-title">Quản lý cẩm nang</div>
                <div className="add-new-handbook row">
                    <div className="col-6 form-group">
                        <label>Tên cẩm nang</label>
                        <input className="form-control" type="text" value={this.state.name}
                            onChange={(event) => this.handleOnChangeInput(event, 'name')}
                        />
                    </div>
                    <div className="col-6 form-group">
                        <label>Ảnh cẩm nang</label>
                        <input className="form-control-file" type="file"
                            onChange={(event) => this.handleOnChangeImage(event)}
                        />
                    </div>
                    <div className="col-12">
                        <MdEditor
                            style={{ height: '300px' }}
                            renderHTML={text => mdParser.render(text)}
                            onChange={this.handleEditorChange}
                            value={this.state.descriptionMarkdown}
                        />
                    </div>
                    <div className="col-12">
                        <button className="btn-save-handbook" onClick={() => this.handleSaveHandbook()}>Save</button>
                    </div>
                </div>
            </div>
        );
    }
}
const mapStateToProps = state => {
    return {

    };
};

const mapDispatchToProps = dispatch => {
    return {
    };
};
export default connect(null, null)(ManageHandbook);
import React, { Component } from 'react';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import { Button, Modal, ModalHeader, ModalBody, ModalFooter } from 'reactstrap';
import { emitter } from "../../utils/emitter";
import './ModalUser.scss'

class ModalUser extends Component {

    constructor(pros) {
        super(pros)
        this.state = {
            email: '',
            password: '',
            firstName: '',
            lastName: '',
            address: ''
        }
        this.listenToEmitter()
    }

    listenToEmitter() {
        emitter.on('EVENT_CLEAR_MODAL_DATA', () => {
            this.setState({
                email: '',
                password: '',
                firstName: '',
                lastName: '',
                address: ''
            })
        })
    }
    toggle = () => {
        this.props.toggleFromParent()
    }

    componentDidMount() {

    }

    handleOnChangeInput = (event, id) => {
        let copyState = { ...this.state }
        copyState[id] = event.target.value
        this.setState({
            ...copyState
        })
    }
    checkValidateInput = () => {
        let isValid = true
        let arrInput = ['email', 'password', 'firstName', 'lastName', 'address']
        for (let i = 0; i < arrInput.length; i++) {
            if (!this.state[arrInput[i]]) {
                isValid = false
                alert('Missing parameter: ' + arrInput[i])
                break
            }
        }
        return isValid
    }

    handleAddNewUser = () => {
        let isValid = this.checkValidateInput()
        if (isValid === true) {
            this.props.createNewuser(this.state, 'abc')
        }
    }

    render() {
        return (
            <Modal
                isOpen={this.props.isOpen}
                toggle={() => { this.toggle() }}
                className={'modal-user-container'}
                size='lg'
                centered // Thêm cái này để Modal hiện ra chính giữa màn hình cho đẹp
            >
                <div className="modal-user-content">
                    <div className="modal-user-header">
                        <span className="title">Create a new user</span>
                        <span className="btn-close" onClick={() => { this.toggle() }}>
                            <i className="fas fa-times"></i>
                        </span>
                    </div>

                    <ModalBody>
                        <div className="modal-user-body">
                            <div className="row"> {/* Dùng row để chia cột */}
                                <div className="col-6 form-group">
                                    <label>Email</label>
                                    <input
                                        type="text"
                                        className="form-control" // Thêm class này để ăn CSS input
                                        onChange={(event) => { this.handleOnChangeInput(event, "email") }}
                                        value={this.state.email}
                                        placeholder="Enter email"
                                    />
                                </div>
                                <div className="col-6 form-group">
                                    <label>Password</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        onChange={(event) => { this.handleOnChangeInput(event, "password") }}
                                        value={this.state.password}
                                        placeholder="Enter password"
                                    />
                                </div>
                                <div className="col-6 form-group">
                                    <label>First name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        onChange={(event) => { this.handleOnChangeInput(event, "firstName") }}
                                        value={this.state.firstName}
                                        placeholder="Enter first name"
                                    />
                                </div>
                                <div className="col-6 form-group">
                                    <label>Last Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        onChange={(event) => { this.handleOnChangeInput(event, "lastName") }}
                                        value={this.state.lastName}
                                        placeholder="Enter last name"
                                    />
                                </div>
                                <div className="col-12 form-group"> {/* Địa chỉ cho full chiều ngang */}
                                    <label>Address</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        onChange={(event) => { this.handleOnChangeInput(event, "address") }}
                                        value={this.state.address}
                                        placeholder="Enter address"
                                    />
                                </div>
                            </div>
                        </div>
                    </ModalBody>

                    <div className="modal-user-footer">
                        <button
                            className="btn-add" // Sử dụng class từ SCSS
                            onClick={() => { this.handleAddNewUser() }}
                        >
                            Add new
                        </button>
                        <button
                            className="btn-close-modal" // Sử dụng class từ SCSS
                            onClick={() => { this.toggle() }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </Modal>
        )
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

export default connect(mapStateToProps, mapDispatchToProps)(ModalUser);






import React, { Component } from 'react';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';


class HomeFooter extends Component {

    render() {
        return (
            <div className="home-footer">
                <p>&copy; 2025 Mai Hong Phuc. More information, please my facebook channel.
                    <a target="_blank" href='https://www.facebook.com/mai.hong.phuc.241487'>
                        &#8594;Click here &#8594;
                    </a>
                </p>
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

export default connect(mapStateToProps, mapDispatchToProps)(HomeFooter);

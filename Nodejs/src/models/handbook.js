'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class Handbook extends Model {
        static associate(models) {
            // Định nghĩa các mối quan hệ nếu có
        }
    };
    Handbook.init({
        name: DataTypes.STRING,
        descriptionHTML: DataTypes.TEXT('long'),
        descriptionMarkdown: DataTypes.TEXT('long'),
        image: DataTypes.BLOB('long'),
    }, {
        sequelize,
        modelName: 'Handbook',
    });
    return Handbook;
};
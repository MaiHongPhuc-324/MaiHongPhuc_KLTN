'use strict';
const {
    Model,
    BOOLEAN
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class History extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate(models) {
            // Thêm 2 dòng này để nối History với User (Bác sĩ và Bệnh nhân)
            History.belongsTo(models.User, { foreignKey: 'patientId', targetKey: 'id', as: 'patientDataHistory' });
            History.belongsTo(models.User, { foreignKey: 'doctorId', targetKey: 'id', as: 'doctorDataHistory' });
        }
    }
    History.init({
        patientId: DataTypes.INTEGER,
        doctorId: DataTypes.INTEGER,
        description: DataTypes.TEXT,
        nextDate: DataTypes.STRING,
        amount: DataTypes.STRING
    }, {
        sequelize,
        modelName: 'History',
    });
    return History;
};
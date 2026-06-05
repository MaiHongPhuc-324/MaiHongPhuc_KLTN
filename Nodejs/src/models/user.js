'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.belongsTo(models.Allcode, { foreignKey: 'positionId', targetKey: 'keyMap', as: 'positionData' });
      User.belongsTo(models.Allcode, { foreignKey: 'gender', targetKey: 'keyMap', as: 'genderData' });
      User.hasOne(models.Markdown, { foreignKey: 'doctorId' });
      User.hasOne(models.Doctor_Infor, { foreignKey: 'doctorId' });
      User.hasMany(models.Schedule, { foreignKey: 'doctorId', as: 'doctorData' });
      User.hasMany(models.Booking, { foreignKey: 'patientId', as: 'patientData' });
      User.hasMany(models.History, { foreignKey: 'patientId', as: 'patientDataHistory' });
      User.hasMany(models.History, { foreignKey: 'doctorId', as: 'doctorDataHistory' });
    }
  };
  User.init({
    password: DataTypes.STRING,
    firstName: DataTypes.STRING,
    lastName: DataTypes.STRING,
    email: DataTypes.STRING,
    address: DataTypes.STRING,
    phoneNumber: DataTypes.STRING,
    gender: DataTypes.STRING,
    birthday: DataTypes.STRING,
    image: DataTypes.BLOB('long'),
    roleId: DataTypes.STRING,
    positionId: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};
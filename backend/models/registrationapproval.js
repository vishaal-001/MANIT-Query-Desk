'use strict'
module.exports = (sequelize, DataTypes) => {
  class RegistrationApproval extends sequelize.Sequelize.Model {}
  RegistrationApproval.init({
    applicant_id: DataTypes.INTEGER,
    approver_id: DataTypes.INTEGER,
    approver_role: DataTypes.STRING,
    decision: DataTypes.STRING,
    reason: DataTypes.STRING,
    decided_at: DataTypes.DATE,
  }, { sequelize, modelName: 'RegistrationApproval' })
  RegistrationApproval.associate = (models) => {
    RegistrationApproval.belongsTo(models.User, { foreignKey: 'applicant_id', as: 'applicant' })
    RegistrationApproval.belongsTo(models.User, { foreignKey: 'approver_id', as: 'approver' })
  }
  return RegistrationApproval
}

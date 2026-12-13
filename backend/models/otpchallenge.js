'use strict'
module.exports = (sequelize, DataTypes) => {
  class OtpChallenge extends sequelize.Sequelize.Model {}
  OtpChallenge.init({
    email: DataTypes.STRING,
    registration_token: DataTypes.STRING,
    otp_hash: DataTypes.STRING,
    expires_at: DataTypes.DATE,
    resend_available_at: DataTypes.DATE,
    attempts: DataTypes.INTEGER,
    verified_at: DataTypes.DATE,
    invalidated_at: DataTypes.DATE,
    purpose: DataTypes.STRING,
    pending_password_hash: DataTypes.STRING,
  }, { sequelize, modelName: 'OtpChallenge' })
  return OtpChallenge
}

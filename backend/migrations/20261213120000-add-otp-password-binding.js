'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable('OtpChallenges')
    if (!columns.purpose) await queryInterface.addColumn('OtpChallenges', 'purpose', { type: Sequelize.STRING, allowNull: false, defaultValue: 'registration' })
    if (!columns.pending_password_hash) await queryInterface.addColumn('OtpChallenges', 'pending_password_hash', { type: Sequelize.STRING, allowNull: true })
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('OtpChallenges', 'pending_password_hash')
    await queryInterface.removeColumn('OtpChallenges', 'purpose')
  },
}

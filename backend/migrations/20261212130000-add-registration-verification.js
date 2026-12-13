'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    const userColumns = await queryInterface.describeTable('Users')
    const additions = {
      scholar_number: { type: Sequelize.STRING, allowNull: true },
      employee_id: { type: Sequelize.STRING, allowNull: true },
      designation: { type: Sequelize.STRING, allowNull: true },
      email_verified: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      email_verified_at: { type: Sequelize.DATE, allowNull: true },
      registration_status: { type: Sequelize.STRING, allowNull: false, defaultValue: 'approved' },
      registration_requested_at: { type: Sequelize.DATE, allowNull: true },
      approval_decided_at: { type: Sequelize.DATE, allowNull: true },
      rejection_reason: { type: Sequelize.STRING, allowNull: true },
      approved_by: { type: Sequelize.INTEGER, allowNull: true },
      approval_role: { type: Sequelize.STRING, allowNull: true },
    }
    for (const [name, definition] of Object.entries(additions)) {
      if (!userColumns[name]) await queryInterface.addColumn('Users', name, definition)
    }

    const tables = await queryInterface.showAllTables()
    if (!tables.includes('OtpChallenges')) {
      await queryInterface.createTable('OtpChallenges', {
        id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
        email: { type: Sequelize.STRING, allowNull: false },
        registration_token: { type: Sequelize.STRING, allowNull: false },
        otp_hash: { type: Sequelize.STRING, allowNull: false },
        expires_at: { type: Sequelize.DATE, allowNull: false },
        resend_available_at: { type: Sequelize.DATE, allowNull: false },
        attempts: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
        verified_at: { type: Sequelize.DATE, allowNull: true },
        invalidated_at: { type: Sequelize.DATE, allowNull: true },
        createdAt: { allowNull: false, type: Sequelize.DATE },
        updatedAt: { allowNull: false, type: Sequelize.DATE },
      })
    }
    if (!tables.includes('RegistrationApprovals')) {
      await queryInterface.createTable('RegistrationApprovals', {
        id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
        applicant_id: { type: Sequelize.INTEGER, allowNull: false },
        approver_id: { type: Sequelize.INTEGER, allowNull: false },
        approver_role: { type: Sequelize.STRING, allowNull: false },
        decision: { type: Sequelize.STRING, allowNull: false },
        reason: { type: Sequelize.STRING, allowNull: true },
        decided_at: { type: Sequelize.DATE, allowNull: false },
        createdAt: { allowNull: false, type: Sequelize.DATE },
        updatedAt: { allowNull: false, type: Sequelize.DATE },
      })
    }
    const notificationColumns = await queryInterface.describeTable('Notifications')
    if (!notificationColumns.registration_request_id) await queryInterface.addColumn('Notifications', 'registration_request_id', { type: Sequelize.INTEGER, allowNull: true })
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('Notifications', 'registration_request_id')
    await queryInterface.dropTable('RegistrationApprovals')
    await queryInterface.dropTable('OtpChallenges')
    for (const name of ['scholar_number', 'employee_id', 'designation', 'email_verified', 'email_verified_at', 'registration_status', 'registration_requested_at', 'approval_decided_at', 'rejection_reason', 'approved_by', 'approval_role']) await queryInterface.removeColumn('Users', name)
  },
}

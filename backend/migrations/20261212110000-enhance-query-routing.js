'use strict'
module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = [
      ['tracking_id', { type: Sequelize.STRING, allowNull: true, unique: true }],
      ['query_type', { type: Sequelize.STRING, allowNull: false, defaultValue: 'public_department' }],
      ['priority', { type: Sequelize.STRING, allowNull: false, defaultValue: 'normal' }],
      ['target_faculty_id', { type: Sequelize.INTEGER, allowNull: true }],
      ['escalated', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false }],
      ['escalated_at', { type: Sequelize.DATE, allowNull: true }],
      ['first_response_at', { type: Sequelize.DATE, allowNull: true }],
      ['resolved_at', { type: Sequelize.DATE, allowNull: true }],
      ['closed_at', { type: Sequelize.DATE, allowNull: true }],
      ['reopened_at', { type: Sequelize.DATE, allowNull: true }],
    ]
    for (const [name, definition] of columns) await queryInterface.addColumn('Queries', name, definition)
    await queryInterface.addColumn('QueryResponses', 'sender_role', { type: Sequelize.STRING, allowNull: true })
    await queryInterface.createTable('QueryAssignments', { id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false }, query_id: { type: Sequelize.INTEGER, allowNull: false }, faculty_id: { type: Sequelize.INTEGER, allowNull: false }, assigned_by: { type: Sequelize.INTEGER, allowNull: false }, assigned_at: { type: Sequelize.DATE, allowNull: false }, createdAt: { type: Sequelize.DATE, allowNull: false }, updatedAt: { type: Sequelize.DATE, allowNull: false } })
    await queryInterface.createTable('QueryHistories', { id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false }, query_id: { type: Sequelize.INTEGER, allowNull: false }, actor_id: { type: Sequelize.INTEGER, allowNull: false }, action: { type: Sequelize.STRING, allowNull: false }, from_status: { type: Sequelize.STRING, allowNull: true }, to_status: { type: Sequelize.STRING, allowNull: true }, metadata: { type: Sequelize.JSON, allowNull: true }, createdAt: { type: Sequelize.DATE, allowNull: false }, updatedAt: { type: Sequelize.DATE, allowNull: false } })
    await queryInterface.createTable('Notifications', { id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false }, user_id: { type: Sequelize.INTEGER, allowNull: false }, query_id: { type: Sequelize.INTEGER, allowNull: true }, type: { type: Sequelize.STRING, allowNull: false }, message: { type: Sequelize.STRING, allowNull: false }, is_read: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false }, createdAt: { type: Sequelize.DATE, allowNull: false }, updatedAt: { type: Sequelize.DATE, allowNull: false } })
    await queryInterface.sequelize.query("UPDATE Queries SET query_type = 'public_department', priority = 'normal', escalated = false WHERE query_type IS NULL OR query_type = ''")
  },
  async down(queryInterface) {
    await queryInterface.dropTable('Notifications'); await queryInterface.dropTable('QueryHistories'); await queryInterface.dropTable('QueryAssignments')
    await queryInterface.removeColumn('QueryResponses', 'sender_role')
    for (const name of ['tracking_id', 'query_type', 'priority', 'target_faculty_id', 'escalated', 'escalated_at', 'first_response_at', 'resolved_at', 'closed_at', 'reopened_at']) await queryInterface.removeColumn('Queries', name)
  },
}

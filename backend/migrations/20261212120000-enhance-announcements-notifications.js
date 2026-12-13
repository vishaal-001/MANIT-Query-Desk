'use strict'
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Announcements', 'pinned', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false })
    await queryInterface.addColumn('Announcements', 'pinned_by', { type: Sequelize.INTEGER, allowNull: true })
    await queryInterface.addColumn('Announcements', 'pinned_at', { type: Sequelize.DATE, allowNull: true })
    await queryInterface.addColumn('Notifications', 'announcement_id', { type: Sequelize.INTEGER, allowNull: true })
    await queryInterface.addColumn('Notifications', 'document_id', { type: Sequelize.INTEGER, allowNull: true })
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('Notifications', 'document_id')
    await queryInterface.removeColumn('Notifications', 'announcement_id')
    await queryInterface.removeColumn('Announcements', 'pinned_at')
    await queryInterface.removeColumn('Announcements', 'pinned_by')
    await queryInterface.removeColumn('Announcements', 'pinned')
  },
}

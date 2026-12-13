'use strict'

module.exports = {
  async up(queryInterface) {
    const tables = await queryInterface.showAllTables()
    const normalizedTables = tables.map((table) => typeof table === 'string' ? table.toLowerCase() : String(table.tableName || table).toLowerCase())
    if (normalizedTables.includes('notifications')) {
      const notifications = await queryInterface.describeTable('Notifications')
      if (notifications.document_id) await queryInterface.removeColumn('Notifications', 'document_id')
    }
    if (normalizedTables.includes('documents')) await queryInterface.dropTable('Documents')
  },

  async down(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables()
    const normalizedTables = tables.map((table) => typeof table === 'string' ? table.toLowerCase() : String(table.tableName || table).toLowerCase())
    if (normalizedTables.includes('notifications')) {
      const notifications = await queryInterface.describeTable('Notifications')
      if (!notifications.document_id) await queryInterface.addColumn('Notifications', 'document_id', { type: Sequelize.INTEGER, allowNull: true })
    }
    if (!normalizedTables.includes('documents')) {
      await queryInterface.createTable('Documents', {
        id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
        uploadedby: { type: Sequelize.INTEGER, allowNull: false },
        title: { type: Sequelize.STRING, allowNull: true },
        description: { type: Sequelize.STRING, allowNull: true },
        category: { type: Sequelize.STRING, allowNull: true },
        department: { type: Sequelize.STRING, allowNull: true },
        filepath: { type: Sequelize.STRING, allowNull: true },
        subject: { type: Sequelize.STRING, allowNull: true },
        isapproved: { type: Sequelize.BOOLEAN, allowNull: true },
        createdAt: { type: Sequelize.DATE, allowNull: false },
        updatedAt: { type: Sequelize.DATE, allowNull: false },
      })
    }
  },
}

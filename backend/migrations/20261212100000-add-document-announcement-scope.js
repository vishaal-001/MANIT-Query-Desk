'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Documents', 'description', { type: Sequelize.STRING, allowNull: true })
    await queryInterface.addColumn('Documents', 'category', { type: Sequelize.STRING, allowNull: true, defaultValue: 'academic' })
    await queryInterface.addColumn('Documents', 'department', { type: Sequelize.STRING, allowNull: true })
    await queryInterface.addColumn('Announcements', 'department', { type: Sequelize.STRING, allowNull: true })
    await queryInterface.addColumn('Announcements', 'audience', { type: Sequelize.STRING, allowNull: true, defaultValue: 'department' })
    await queryInterface.addColumn('Announcements', 'isactive', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true })
    await queryInterface.sequelize.query('UPDATE Documents d INNER JOIN Users u ON u.id = d.uploadedby SET d.department = u.department WHERE d.department IS NULL')
    await queryInterface.sequelize.query("UPDATE Announcements a INNER JOIN Users u ON u.id = a.postby SET a.department = u.department WHERE a.department IS NULL AND a.audience = 'department'")
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('Documents', 'description')
    await queryInterface.removeColumn('Documents', 'category')
    await queryInterface.removeColumn('Documents', 'department')
    await queryInterface.removeColumn('Announcements', 'department')
    await queryInterface.removeColumn('Announcements', 'audience')
    await queryInterface.removeColumn('Announcements', 'isactive')
  },
}

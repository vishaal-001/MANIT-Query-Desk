'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Queries', 'category', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: 'other',
    })
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('Queries', 'category')
  },
}

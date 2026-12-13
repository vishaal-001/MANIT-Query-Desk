'use strict'
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query("UPDATE Queries SET tracking_id = CONCAT('MQD-', YEAR(createdAt), '-', LPAD(id, 4, '0')) WHERE tracking_id IS NULL OR tracking_id = ''")
  },
  async down() {},
}

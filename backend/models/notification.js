'use strict'
module.exports = (sequelize, DataTypes) => {
  class Notification extends sequelize.Sequelize.Model {}
  Notification.init({ user_id: DataTypes.INTEGER, query_id: DataTypes.INTEGER, announcement_id: DataTypes.INTEGER, document_id: DataTypes.INTEGER, registration_request_id: DataTypes.INTEGER, type: DataTypes.STRING, message: DataTypes.STRING, is_read: DataTypes.BOOLEAN }, { sequelize, modelName: 'Notification' })
  Notification.associate = (models) => { Notification.belongsTo(models.User, { foreignKey: 'user_id', as: 'recipient' }); Notification.belongsTo(models.Query, { foreignKey: 'query_id', as: 'query' }); Notification.belongsTo(models.Announcement, { foreignKey: 'announcement_id', as: 'announcement' }); Notification.belongsTo(models.Document, { foreignKey: 'document_id', as: 'document' }) }
  return Notification
}

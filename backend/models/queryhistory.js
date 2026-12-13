'use strict'
module.exports = (sequelize, DataTypes) => {
  class QueryHistory extends sequelize.Sequelize.Model {}
  QueryHistory.init({ query_id: DataTypes.INTEGER, actor_id: DataTypes.INTEGER, action: DataTypes.STRING, from_status: DataTypes.STRING, to_status: DataTypes.STRING, metadata: DataTypes.JSON, createdAt: DataTypes.DATE, updatedAt: DataTypes.DATE }, { sequelize, modelName: 'QueryHistory' })
  QueryHistory.associate = (models) => { QueryHistory.belongsTo(models.Query, { foreignKey: 'query_id' }); QueryHistory.belongsTo(models.User, { foreignKey: 'actor_id', as: 'actor' }) }
  return QueryHistory
}

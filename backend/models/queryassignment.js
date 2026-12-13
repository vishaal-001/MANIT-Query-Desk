'use strict'
module.exports = (sequelize, DataTypes) => {
  class QueryAssignment extends sequelize.Sequelize.Model {}
  QueryAssignment.init({ query_id: DataTypes.INTEGER, faculty_id: DataTypes.INTEGER, assigned_by: DataTypes.INTEGER, assigned_at: DataTypes.DATE }, { sequelize, modelName: 'QueryAssignment' })
  QueryAssignment.associate = (models) => { QueryAssignment.belongsTo(models.Query, { foreignKey: 'query_id' }); QueryAssignment.belongsTo(models.User, { foreignKey: 'faculty_id', as: 'faculty' }); QueryAssignment.belongsTo(models.User, { foreignKey: 'assigned_by', as: 'assigner' }) }
  return QueryAssignment
}

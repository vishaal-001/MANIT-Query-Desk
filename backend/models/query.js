'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class Query extends Model {
    static associate(models) {
      Query.belongsTo(models.User,{
        foreignKey : "queryby" , as : "student"
      })

      Query.hasMany(models.QueryResponse,{
        foreignKey : "query" , as : "answers"
      })
      Query.belongsTo(models.User, { foreignKey: 'target_faculty_id', as: 'targetFaculty' })
      Query.hasMany(models.QueryAssignment, { foreignKey: 'query_id', as: 'assignments' })
      Query.hasMany(models.QueryHistory, { foreignKey: 'query_id', as: 'history' })
    }
  }
  Query.init({
    subject: DataTypes.STRING,
    query_text: DataTypes.STRING,
    category: DataTypes.STRING,
    status: DataTypes.STRING,
    isactive: DataTypes.BOOLEAN
    ,tracking_id: DataTypes.STRING
    ,query_type: DataTypes.STRING
    ,priority: DataTypes.STRING
    ,target_faculty_id: DataTypes.INTEGER
    ,escalated: DataTypes.BOOLEAN
    ,escalated_at: DataTypes.DATE
    ,first_response_at: DataTypes.DATE
    ,resolved_at: DataTypes.DATE
    ,closed_at: DataTypes.DATE
    ,reopened_at: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'Query',
  })
  return Query
}

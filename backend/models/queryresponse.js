'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class QueryResponse extends Model {
    static associate(models) {
      QueryResponse.belongsTo(models.User,{
        foreignKey : "responseby", as: 'responder'
      })
      QueryResponse.belongsTo(models.Query,{
        foreignKey : "query", as: 'queryRecord'
      })
    }
  }
  QueryResponse.init({
    response_text: DataTypes.STRING,
    sender_role: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'QueryResponse',
  })
  return QueryResponse
}

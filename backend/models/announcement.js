'use strict'
const {
  Model
} = require('sequelize')
module.exports = (sequelize, DataTypes) => {
  class Announcement extends Model {
    static associate(models) {
      Announcement.belongsTo(models.User, { foreignKey: 'postby', as: 'publisher' })
    }
  }
  Announcement.init({
    title: DataTypes.STRING,
    message: DataTypes.STRING,
    department: DataTypes.STRING,
    audience: DataTypes.STRING,
    isactive: DataTypes.BOOLEAN,
    pinned: DataTypes.BOOLEAN,
    pinned_by: DataTypes.INTEGER,
    pinned_at: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'Announcement',
  })
  return Announcement
}

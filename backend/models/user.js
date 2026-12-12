'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      // define association here
    }
  }
  User.init({
    name: {
      type : DataTypes.STRING,
      allowNull: false,
      validate : {
        notNull : {msg : "Name Can't be Null"},
        notEmpty : {msg : "Name Can't be Empty"}
      }
    },
    email: {
      type : DataTypes.STRING,
      allowNull: false,
      validate : {
        notNull : {msg : "Email Can't be Null"},
        notEmpty : {msg : "Email Can't be Empty"},
        isEmail : {msg : "Wrong Email Format"}
      }
    },
    password: {
      type : DataTypes.STRING,
      allowNull: false,
      validate : {
        notNull : {msg : "Password Can't be Null"},
        notEmpty : {msg : "Password Can't be Empty"}
      }
    },
    role: {
      type : DataTypes.STRING,
      allowNull: false,
      validate : {
        notNull : {msg : "Role Can't be Null"},
        notEmpty : {msg : "Role Can't be Empty"}
      }
    },
    department: {
      type : DataTypes.STRING,
      allowNull: false,
      validate : {
        notNull : {msg : "Department Can't be Null"},
        notEmpty : {msg : "Department Can't be Empty"}
      }
    },
    active_status: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Chat = sequelize.define("chat", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  // ✅ ADD HERE
  users: {
    type: DataTypes.ARRAY(DataTypes.INTEGER),
    defaultValue: [],
    allowNull: true,
  },

  name: { type: DataTypes.STRING, allowNull: false },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  initials: {
    type: DataTypes.STRING,
  },
  avatar: {
    type: DataTypes.STRING,
  },
  preview: { type: DataTypes.STRING },
  time: {
    type: DataTypes.STRING,
  },
  badge: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  pinned: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  isYou: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  ticks: {
    type: DataTypes.STRING,
    defaultValue: "single", // "single" | "double"
  },
  voice: { type: DataTypes.BOOLEAN, defaultValue: false },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});
module.exports = Chat;

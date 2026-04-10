const { DataTypes } = require("sequelize");
const sequelize = require("../config/database"); // make sure this path is correct

const Conversation = sequelize.define(
  "conversation",
  {
    users: {
      type: DataTypes.ARRAY(DataTypes.INTEGER),
      defaultValue: [],
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    preview: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    time: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    badge: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    pinned: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: "conversations", // ✅ matches your pgAdmin table name exactly
    timestamps: false,
  },
);

module.exports = Conversation;

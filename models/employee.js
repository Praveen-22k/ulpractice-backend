const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Employee = sequelize.define(
  "employee",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: { type: DataTypes.STRING },
    age: { type: DataTypes.INTEGER },
    salary: { type: DataTypes.DECIMAL(10, 2) },
    department: { type: DataTypes.STRING },
  },
  {
    timestamps: false,
    tableName: "employee",
  },
);

module.exports = Employee;

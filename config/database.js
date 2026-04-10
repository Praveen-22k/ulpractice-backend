const { Sequelize } = require("sequelize");
const sequelize = new Sequelize("MyDb", "postgres", "PraveenK@200222", {
  host: "localhost",
  dialect: "postgres",
});
module.exports = sequelize;

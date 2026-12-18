const mysql2 = require("mysql2/promise");
const dbConfig = require("../db-config");

const db = mysql2.createPool(dbConfig);

module.exports = db;

const mysql = require("mysql2");

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    port: 3306, 
    password: "",
    database: "users"
});

connection.connect((err) => {
    if (err) {
        console.log("❌ Connection failed:", err.stack);
    } else {
        console.log("✅ Connected to users successfully");
    }
});

module.exports = connection;

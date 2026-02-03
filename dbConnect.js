const mysql = require("mysql2");

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    port: 3360, 
    password: "",
    database: "userss"
});

connection.connect((err) => {
    if (err) {
        console.log("❌ Connection failed:", err.stack);
    } else {
        console.log("✅ Connected to userss successfully");
    }
});

module.exports = connection;

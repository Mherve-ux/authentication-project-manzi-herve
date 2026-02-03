
const express = require ('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const userRouter=require('./user2');
const authMiddleware = require('./middleware/authMiddleware');
const authorize = require('./middleware/authorize');




const app = express();
const port = 5000;

app.use(bodyParser.json());
const db = mysql.createConnection({
    host:'localhost',
    port: 3360, 
    user:'root',
   password:'',
  database:'inventoryDB'

 });

 app.use((req, res, next) => {
   console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
   next();
 });


 db.connect((err) => {
    if (err) {
    console.error('Database connection failed:', err.message);
  } else {
     console.log('Connected to inventoryDB');
   }
 });

function validateProduct(req, res, next) {
 const { name, quantity } = req.body;

 if (!name || typeof name !== 'string' || name.trim() === '') {
   return res.status(400).json({ error: 'Invalid product name' });
   }

  if (quantity == null || isNaN(quantity) || quantity < 0) {
    return res.status(400).json({ error: 'Invalid product quantity' });
  }

  next(); 
 }


 app.post('/productssss',validateProduct, authMiddleware, authorize('admin'),(req, res) => {
   const { name, quantity } = req.body;
   const sql = 'INSERT INTO productssss (name, quantity) VALUES (?, ?)';
   db.query(sql, [name, quantity], (err, result) => {
     if (err) return res.status(500).json({ error: err.message });
     res.json({ message: 'Product added successfully', id: result.insertId });
   });
 });

 app.get('/productssss', (req, res) => {
 const sql = 'SELECT * FROM productssss';
   db.query(sql, (err, results) => {
     if (err) return res.status(500).json({ error: err.message });
     res.json(results);
  });
 });


app.put('/productssss/:id', (req, res) => {
  const { id } = req.params;
  const { name, quantity } = req.body;
  const sql = 'UPDATE productssss SET name = ?, quantity = ? WHERE id = ?';
   db.query(sql, [name, quantity, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
     res.json({ message: 'Product updated successfully' });
   });
 });

 app.delete('/productssss/:id', (req, res) => {
   const { id } = req.params;
   const sql = 'DELETE FROM productssss WHERE id = ?';
   db.query(sql, [id], (err) => {
     if (err) return res.status(500).json({ error: err.message });
     res.json({ message: ' Product deleted successfully' });
   });
 });
app.use("/user2", userRouter)

 app.use((err, req, res, next) => {
   console.error('Unexpected error:', err);
   res.status(500).json({ error: 'Internal Server Error' });
 });

app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});

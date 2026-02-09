require('dotenv').config(); // add this at the very top

const bcrypt=require("bcrypt");
const jwt=require("jsonwebtoken");
const db=require("./dbConnect");

const authenticate = require("./middleware/authMiddleware");
const departmentAccess = require("./middleware/abacMiddleware");

const express=require("express");


const router=express.Router();

router.post("/register",async(req,res)=>{
    const{username,password,role,department}=req.body;

    try{
        const hashed= await bcrypt.hash(password,10);
        const query="INSERT INTO users(username,password,role,department) VALUES(?,?,?,?)";
        db.execute(query,[username,hashed,role,department],(err,results)=>{
            if(err) {
                console.log(err);
                res.status(500).json({"message":"Database error"});
            }

            res.status(201).json({
                results,
                "message":"User created successfully"
            })
        })

    } catch(error) {
        console.log("Error occured",error);
        res.status(500).json({
            "message":"Error occured"
        })

    }
})



router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const query = "SELECT * FROM users WHERE username = ?";

    db.execute(query, [username], async (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Database error" });
      }

      if (results.length === 0) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      const user = results[0];

      
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      
      const token = jwt.sign(
        {
          id: user.id,
          role: user.role,
          department: user.department
        },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );

      res.status(200).json({
        message: "Login successful",
        token
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Login failed" });
  }
});

router.get("/profile", authenticate, (req, res) => {
  res.json({
    message: "Access granted",
    user: req.user
  });
});

router.get(
  "/finance",
  authenticate,               
  departmentAccess("Finance"),
  (req, res) => {
    res.json({ message: "Finance access granted" });
  }
);

module.exports=router


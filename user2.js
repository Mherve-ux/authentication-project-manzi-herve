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
        const query="INSERT INTO back(username,password,role,department) VALUES(?,?,?,?)";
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
router.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, results) => {
      if (results.length === 0)
        return res.status(401).json({ message: "Invalid credentials" });

      const user = results[0];

      const match = await bcrypt.compare(password, user.password);
      if (!match)
        return res.status(401).json({ message: "Invalid credentials" });

      const token = jwt.sign(
        {
          id: user.id,
          role: user.role,
          department: user.department
        },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );

      res.json({ token });
    }
  );
});

function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: "No token" });

  const token = header.split(" ")[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
}

function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role))
      return res.status(403).json({ message: "Access denied" });
    next();
  };
}

router.get("/admin", auth, allowRoles("admin"), (req, res) => {
  res.json({ message: "Welcome admin " });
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


const departmentAccess = (allowedDepartment) => {
  return (req, res, next) => {
    if (req.user.department !== allowedDepartment) {
      return res.status(403).json({ message: "Department access denied" });
    }
    next();
  };
};

module.exports = departmentAccess;

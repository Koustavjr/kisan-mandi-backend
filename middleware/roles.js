exports.requireRole = (role) => (req, res, next) => {
  if (!req.user || req.user.userType !== role) {
    return res.status(403).json({ message: "Access denied: Insufficient permissions" });
  }
  next();
};
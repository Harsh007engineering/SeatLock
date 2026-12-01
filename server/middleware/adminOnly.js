// Restricts sensitive endpoints (analytics, event creation, ticket check-in) to users with the "admin" role
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required." });
  }
  next();
};

export default adminOnly;

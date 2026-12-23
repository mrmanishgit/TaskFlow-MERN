const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");
const {register,login} = require("../controllers/authController");
const authRateLimit = () => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts. Please try again later." }
});

router.post("/register",authRateLimit(),register);
router.post("/login",authRateLimit(),login);
module.exports = router;

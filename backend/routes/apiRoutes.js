const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Expense = require("../models/Expense");
const auth = require("../middleware/auth");


// 🔹 REGISTER
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  const exist = await User.findOne({ email });
  if (exist) return res.status(400).json({ msg: "Email exists" });

  const hash = await bcrypt.hash(password, 10);

  const user = new User({ name, email, password: hash });
  await user.save();

  res.json({ msg: "Registered" });
});


// 🔹 LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ msg: "Invalid" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ msg: "Invalid" });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

  res.json({ token });
});


// 🔹 ADD EXPENSE (Protected)
router.post("/expense", auth, async (req, res) => {
  const { title, amount, category } = req.body;

  const expense = new Expense({
    userId: req.user.id,
    title,
    amount,
    category
  });

  await expense.save();

  res.json({ msg: "Expense Added" });
});


// 🔹 GET EXPENSES (Protected)
router.get("/expenses", auth, async (req, res) => {
  const data = await Expense.find({ userId: req.user.id });
  res.json(data);
});

module.exports = router;
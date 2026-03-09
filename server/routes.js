const express = require("express");
const router = express.Router();

const User = require("./userModel");
const Transaction = require("./transactionModel");


/* LOGIN */

router.post("/login", async (req, res) => {

  const { username, password } = req.body;

  try {

    const user = await User.findOne({ username, password });

    if (user) {

      res.json({
        success: true,
        message: "Login Successful",
        user: user
      });

    } else {

      res.json({
        success: false,
        message: "Invalid Username or Password"
      });

    }

  } catch (error) {
    res.json({ error: error.message });
  }

});


/* CHECK BALANCE */

router.get("/balance/:username", async (req, res) => {

  try {

    const user = await User.findOne({
      username: req.params.username
    });

    if (!user) {
      return res.json({ message: "User Not Found" });
    }

    res.json({
      username: user.username,
      balance: user.balance
    });

  } catch (error) {
    res.json({ error: error.message });
  }

});


/* TRANSFER MONEY */

router.post("/transfer", async (req, res) => {

  const { fromUser, toUser, amount } = req.body;

  try {

    const sender = await User.findOne({ username: fromUser });
    const receiver = await User.findOne({ username: toUser });

    if (!sender || !receiver) {
      return res.json({ message: "User not found" });
    }

    if (sender.balance < amount) {
      return res.json({ message: "Insufficient Balance" });
    }

    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save();
    await receiver.save();

    await Transaction.create({
      fromUser,
      toUser,
      amount
    });

    res.json({
      success: true,
      message: "Transfer Successful"
    });

  } catch (error) {
    res.json({ error: error.message });
  }

});


/* TRANSACTION HISTORY */

router.get("/transactions", async (req, res) => {

  try {

    const list = await Transaction.find();

    res.json(list);

  } catch (error) {
    res.json({ error: error.message });
  }

});

module.exports = router;
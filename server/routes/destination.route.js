const express = require("express");
const router = express.Router();

const {
  createDestination,
  getAllDestinations,
} = require("../Service/destination.Service");

router.get("/", async (req, res) => {
  try {
    res.json(await getAllDestinations());
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.post("/", async (req, res) => {
  try {
    res.status(201).json(await createDestination(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;

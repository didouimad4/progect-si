const express = require("express");
const router = express.Router();

const {
  createDriver,
  getAllDrivers,
  getAvailableDrivers,
} = require("../Service/driver.Service");

router.get("/", async (req, res) => {
  try {
    res.json(await getAllDrivers());
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.get("/available", async (req, res) => {
  try {
    res.json(await getAvailableDrivers());
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.post("/", async (req, res) => {
  try {
    res.status(201).json(await createDriver(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;

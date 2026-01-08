const express = require("express");
const router = express.Router();

const {
  createPricing,
  getAllPricing,
  updatePricingRate,
  deletePricing,
} = require("../Service/pricing.Service");

router.get("/", async (req, res) => {
  try {
    res.json(await getAllPricing());
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.post("/", async (req, res) => {
  try {
    res.status(201).json(await createPricing(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.patch("/:id/rate", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { weightRate } = req.body;
    res.json(await updatePricingRate(id, weightRate));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    res.json(await deletePricing(id));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;

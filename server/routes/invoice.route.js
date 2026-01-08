const express = require("express");
const router = express.Router();

const {
  createInvoice,
  getInvoiceById,
  payInvoice,
} = require("../Service/invoice.Service");



router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const inv = await getInvoiceById(id);
    if (!inv) return res.status(404).json({ message: "Not found" });
    res.json(inv);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.post("/", async (req, res) => {
  try {
    res.status(201).json(await createInvoice(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.patch("/:id/pay", async (req, res) => {
  try {
    const id = Number(req.params.id);
    res.json(await payInvoice(id));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;

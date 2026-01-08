const express = require("express");
const router = express.Router();

const {
  createExpedition,
  getAllExpeditions,
  getExpeditionStatus,
  setSortingCenter,
  setOutForDelivery,
  setDelivered,
  setFailed,
  deleteExpedition,
} = require("../Service/expedition.Service");

router.get("/", async (req, res) => {
  try {
    res.json(await getAllExpeditions());
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.get("/:id/status", async (req, res) => {
  try {
    const id = Number(req.params.id);
    res.json(await getExpeditionStatus(id));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const deleted = await deleteExpedition(id);
    res.json({ success: true, deleted });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.post("/", async (req, res) => {
  try {
    // returns expedition id
    const id = await createExpedition(req.body);
    res.status(201).json({ id });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// status buttons
router.patch("/:id/sorting-center", async (req, res) => {
  try {
    const id = Number(req.params.id);
    res.json(await setSortingCenter(id));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.patch("/:id/out-for-delivery", async (req, res) => {
  try {
    const id = Number(req.params.id);
    res.json(await setOutForDelivery(id));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.patch("/:id/delivered", async (req, res) => {
  try {
    const id = Number(req.params.id);
    res.json(await setDelivered(id));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.patch("/:id/failed", async (req, res) => {
  try {
    const id = Number(req.params.id);
    res.json(await setFailed(id));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;

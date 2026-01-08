const express = require("express");
const router = express.Router();

const {
  createComplaint,
  getAllComplaints,
  deleteComplaint,
} = require("../Service/complaints.Service");

router.get("/", async (req, res) => {
  try {
    res.json(await getAllComplaints());
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});



router.post("/", async (req, res) => {
  try {
    res.status(201).json(await createComplaint(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await deleteComplaint(id);
    res.json({ deleted: true });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;

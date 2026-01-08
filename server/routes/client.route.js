const express = require("express");
const router = express.Router();

const {
  createClient,
  getAllClients,
  getClient,
} = require("../Service/client.Service");

router.get("/", async (req, res) => {
  try {
    res.json(await getAllClients());
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const client = await getClient(id);
    if (!client) return res.status(404).json({ message: "Not found" });
    res.json(client);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.post("/", async (req, res) => {
  try {
    res.status(201).json(await createClient(req.body));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;

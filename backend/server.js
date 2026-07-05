const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Simple route to echo back visualization data
app.post("/visualize", (req, res) => {
  const { type, data } = req.body;
  res.json({ type, data });
});

app.listen(3000, () => {
  console.log("AlgoVision server running on http://localhost:3000");
});

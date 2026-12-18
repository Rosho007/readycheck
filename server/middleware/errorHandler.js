module.exports = (err, req, res, next) => {
  console.error(err.message);
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: "Something went wrong on the server." });
};
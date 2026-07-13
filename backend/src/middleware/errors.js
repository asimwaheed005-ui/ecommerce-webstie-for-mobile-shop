export function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(error, req, res, next) {
  if (error.name === "MulterError") {
    return res.status(400).json({ message: error.message });
  }

  if (error.message === "Only JPEG, PNG, WEBP, and GIF images are allowed") {
    return res.status(400).json({ message: error.message });
  }

  if (error.name === "ValidationError") {
    const message = Object.values(error.errors)[0]?.message || "Invalid data";
    return res.status(400).json({ message });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: "Phone number is already registered" });
  }

  if (error.name === "CastError") {
    return res.status(404).json({ message: "Record not found" });
  }

  console.error(error);
  res.status(500).json({ message: "Something went wrong on the server" });
}

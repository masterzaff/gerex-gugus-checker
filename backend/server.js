const path = require("path");
const express = require("express");
const rateLimit = require("./rateLimit");
const { findStudentByNrp } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "127.0.0.1";

app.disable("x-powered-by");

app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
});

app.use(express.static(path.join(__dirname, "..", "frontend")));

const NRP_REGEX = /^\d{4,14}$/;

app.get("/api/v1/students/:nrp", rateLimit, (req, res) => {
  const { nrp } = req.params;

  if (!NRP_REGEX.test(nrp)) {
    return res.status(404).json({
      status: "error",
      message:
        "Data mahasiswa dengan NRP tersebut tidak ditemukan. Coba cek lagi ya!",
      code: 404,
    });
  }

  const student = findStudentByNrp(nrp);
  if (!student) {
    return res.status(404).json({
      status: "error",
      message:
        "Data mahasiswa dengan NRP tersebut tidak ditemukan. Coba cek lagi ya!",
      code: 404,
    });
  }

  res.json({
    status: "success",
    data: student,
    code: 200,
  });
});

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});

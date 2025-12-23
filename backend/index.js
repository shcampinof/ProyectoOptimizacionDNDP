import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Ruta que recibirá el formulario actual
app.post("/api/penal-registros", (req, res) => {
  console.log("Payload recibido:", req.body);
  res.status(201).json({ ok: true });
});

app.get("/api/ping", (req, res) => {
  res.json({ message: "Backend funcionando" });
});

app.listen(PORT, () => {
  console.log(`Servidor backend en http://localhost:${PORT}`);
});

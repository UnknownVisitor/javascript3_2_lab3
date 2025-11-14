import express from "express";
import fetch from "node-fetch"; 
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

// Ustawienia dla ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

const API_TOKEN = "REXVjsGQqZJtBzrhyjMGcTsmZXRcRqHd"; 
const API_BASE = "https://www.ncei.noaa.gov/cdo-web/api/v2";

app.use(cors());

app.use(express.static(path.join(__dirname, "public")));

// Funkcja pomocnicza PROXYFETCH
async function proxyFetch(endpoint, res) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: { token: API_TOKEN }
    });

    if (!response.ok) {
      // Jeśli NOAA zwraca błąd (np. 401, 403), zwróć go jako JSON
      const errorText = await response.text();
      return res.status(response.status).json({ 
          error: response.statusText,
          message: `Błąd z NOAA API. Sprawdź, czy Twój token jest ważny.`,
          details: errorText.substring(0, 100) 
      });
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    // Błąd połączenia/serwera
    res.status(500).json({ error: "Błąd serwera proxy (wewnętrzny)", details: err.message });
  }
}

// Endpointy proxy
app.get("/stations", (req, res) => {
    // Zachowujemy parametry query (np. limit=25)
    const query = req.url.replace("/stations", ""); 
    proxyFetch(`/stations${query}`, res);
});
app.get("/datasets", (req, res) => proxyFetch("/datasets", res));
app.get("/data", (req, res) => {
    const query = req.url.replace("/data", "");
    proxyFetch(`/data${query}`, res);
});

app.listen(PORT, () => {
  console.log(`Proxy działa na http://localhost:${PORT}`);
});

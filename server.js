// server.js
const express = require('express');
const app = express();
const PORT = process.env.PORT || 5900;

app.use(express.json());

// Country list with codes and ISO
const countries = [
  { name: "United States", code: 1, iso: "US / USA" },
  { name: "India", code: 91, iso: "IN / IND" },
  { name: "Moldova", code: 373, iso: "MD / MDA" },
  { name: "Netherlands", code: 31, iso: "NL / NLD" },
  { name: "Australia", code: 61, iso: "AU / AUS" },
  { name: "United Kingdom", code: 44, iso: "GB / GBR" },
  { name: "Germany", code: 49, iso: "DE / DEU" },
  { name: "Japan", code: 81, iso: "JP / JPN" }
];

// In-memory storage for temporary numbers and SMS messages
const temporaryNumbers = new Map(); // key: number, value: { country, product, price }
const smsMessages = new Map(); // key: number, value: array of messages

// GET /api/list/country - list countries
app.get('/api/list/country', (req, res) => {
  res.json(countries);
});

// POST /api/list/buy - create a new temporary number by country code
// Body: { countryCode: number }
app.post('/api/list/buy', (req, res) => {
  const { countryCode } = req.body;
  if (!countryCode) {
    return res.status(400).json({ error: "countryCode is required" });
  }

  const country = countries.find(c => c.code === countryCode);
  if (!country) {
    return res.status(404).json({ error: "Country not found" });
  }

  // Generate a temporary number (unique string)
  const tempNumber = `${countryCode}${Date.now()}`;

  // Store temporary number info
  temporaryNumbers.set(tempNumber, {
    country: country.name,
    product: "temporary-sms",
    price: 1.00
  });

  // Initialize empty SMS messages array
  smsMessages.set(tempNumber, []);

  console.log(`Temporary number created: ${tempNumber} for country ${country.name}`);

  res.json({
    message: "Temporary number created",
    number: tempNumber,
    country: country.name,
    product: "temporary-sms",
    price: 1.00
  });
});

// GET /api/get-sms?number=temporaryNumber - get SMS messages for a temporary number
app.get('/api/get-sms', (req, res) => {
  const { number } = req.query;
  if (!number) {
    return res.status(400).json({ error: "number query parameter is required" });
  }

  if (!temporaryNumbers.has(number)) {
    return res.status(404).json({ error: "Temporary number not found" });
  }

  const messages = smsMessages.get(number) || [];

  console.log(`SMS messages requested for number: ${number}, count: ${messages.length}`);

  res.json({
    number,
    messages
  });
});

// POST /api/send-sms - add SMS message to a temporary number (for real usage)
// Body: { number: string, text: string }
app.post('/api/send-sms', (req, res) => {
  const { number, text } = req.body;
  if (!number || !text) {
    return res.status(400).json({ error: "number and text are required" });
  }

  if (!temporaryNumbers.has(number)) {
    return res.status(404).json({ error: "Temporary number not found" });
  }

  const messages = smsMessages.get(number);
  messages.push({ text, receivedAt: new Date().toISOString() });
  smsMessages.set(number, messages);

  console.log(`SMS received for number: ${number}, text: ${text}`);

  res.json({ message: "SMS added", number, text });
});

app.listen(PORT, () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PORT } = require('./config');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use('/api', require('./routes'));
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));

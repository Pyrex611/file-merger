const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const mergeRouter = require('./routes/merge');
const downloadRouter = require('./routes/download');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/merge', mergeRouter);
app.use('/api/download', downloadRouter);

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
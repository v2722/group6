require('dotenv').config();
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/bootstrap', require('./routes/bootstrap'));
app.use('/api/subjects', require('./routes/subjects'));
app.use('/api/goals', require('./routes/goals'));
app.use('/api/sessions', require('./routes/sessions'));
app.use('/api/settings', require('./routes/settings'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
});

app.use(express.static(path.join(__dirname, '..')));

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`FocusFlow server running at http://localhost:${port}`));

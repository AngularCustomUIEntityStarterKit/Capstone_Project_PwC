const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/dashboard', require('./middleware/auth'), require('./routes/dashboard'));
app.use('/api/inventory', require('./middleware/auth'), require('./routes/inventory'));
app.use('/api/orders', require('./middleware/auth'), require('./routes/orders'));
app.use('/api/query', require('./middleware/auth'), require('./routes/query'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`WMS API server running at http://localhost:${PORT}`);
});

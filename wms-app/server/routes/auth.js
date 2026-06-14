const router = require('express').Router();

const USERS = [
  { id: 1, username: 'admin', password: 'admin123', name: 'Admin User', role: 'Warehouse Manager' },
  { id: 2, username: 'operator', password: 'op123', name: 'Jane Smith', role: 'Warehouse Operator' }
];

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = USERS.find(u => u.username === username && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  const { password: _, ...safeUser } = user;
  res.json({ token: 'wms-demo-token-2025', user: safeUser });
});

module.exports = router;

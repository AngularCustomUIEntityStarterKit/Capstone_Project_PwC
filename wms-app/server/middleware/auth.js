const DEMO_TOKEN = 'wms-demo-token-2025';

module.exports = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || auth !== `Bearer ${DEMO_TOKEN}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

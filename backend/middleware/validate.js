/**
 * Reusable Express validators.
 * Usage: router.post('/create', validate(['name']), handler)
 */
const validate = (fields) => (req, res, next) => {
  const missing = fields.filter(f => !req.body[f] || !String(req.body[f]).trim());
  if (missing.length) {
    return res.status(400).json({ success: false, message: `Missing required fields: ${missing.join(', ')}` });
  }
  next();
};

module.exports = { validate };

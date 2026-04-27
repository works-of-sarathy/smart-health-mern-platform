export default function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  if (process.env.NODE_ENV === 'development') console.error(err.stack);
  if (err.name === 'ValidationError') {
    const msgs = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ error: msgs.join(', ') });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({ error: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.` });
  }
  res.status(status).json({ error: err.message || 'Internal server error' });
}
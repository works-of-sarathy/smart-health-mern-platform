import rateLimit from 'express-rate-limit';

// General API limiter — 100 requests per 15 minutes
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down and try again later.' },
  skip: (req) => process.env.NODE_ENV === 'test',
});

// Strict auth limiter — 10 attempts per 15 minutes per IP
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait 15 minutes before trying again.' },
  skip: (req) => process.env.NODE_ENV === 'test',
});

// Heavy-compute limiter — 20 AI/analysis calls per 15 minutes
export const analysisLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Analysis limit reached. Please wait before running another analysis.' },
});

export default apiLimiter;
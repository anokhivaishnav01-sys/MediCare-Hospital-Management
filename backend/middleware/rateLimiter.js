const rateLimit = require('express-rate-limit');

// FIX: Brute-force protection on auth routes.
// Without this, an attacker can hammer /login with password guesses or
// /register to spam-create accounts, with zero cost.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts per IP per window
  standardHeaders: true, // return RateLimit-* headers
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts from this IP. Please try again in 15 minutes.',
  },
});

// A slightly looser limiter for the refresh endpoint (legitimate clients call
// this automatically/silently, so it needs more headroom than login).
const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many refresh attempts. Please try again later.',
  },
});

module.exports = { authLimiter, refreshLimiter };

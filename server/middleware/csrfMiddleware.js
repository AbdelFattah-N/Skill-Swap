const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const csrfProtect = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith !== 'SkillSwap') {
    return res.status(403).json({
      success: false,
      message: 'CSRF validation failed: missing or invalid X-Requested-With header.',
    });
  }

  return next();
};

module.exports = csrfProtect;

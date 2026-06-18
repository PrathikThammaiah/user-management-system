const { db } = require('../config/db');

// req.user is set by the authenticate middleware after verifying the JWT.
function getProfile(req, res, next) {
  try {
    const user = db
      .prepare('SELECT id, name, email, created_at FROM users WHERE id = ?')
      .get(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile };

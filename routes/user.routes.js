const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const { getProfile } = require('../controllers/user.controller');

router.get('/profile', authenticate, getProfile);

module.exports = router;

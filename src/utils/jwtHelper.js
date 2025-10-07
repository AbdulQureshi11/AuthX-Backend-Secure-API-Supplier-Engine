// src/utils/jwtHelper.js
import jwt from 'jsonwebtoken';
import config from '../config/config.js';

const jwtHelper = {
  generateToken: (payload) => jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn }),
  verifyToken: (token) => jwt.verify(token, config.jwtSecret)
};

export default jwtHelper;

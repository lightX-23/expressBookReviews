const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;
const app = express();
app.use(express.json());
app.use('/customer', session({
  secret: process.env.SESSION_SECRET || 'fingerprint_customer',
  resave: true,
  saveUninitialized: true
}));
app.use('/customer/auth/*', (req, res, next) => {
  const token = req.session.authorization && req.session.authorization.accessToken;
  if (!token) return res.status(401).json({ message: 'Unauthorized: login required' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'book_review_secret');
    next();
  } catch (_err) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
});
app.use('/customer', customer_routes);
app.use('/', genl_routes);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server is running on port ' + PORT));

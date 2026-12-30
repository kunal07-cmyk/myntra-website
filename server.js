const express = require('express');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Read local .env values; production hosts should inject environment variables.
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const entry = line.trim();
    if (!entry || entry.startsWith('#')) continue;
    const separator = entry.indexOf('=');
    if (separator < 1) continue;
    const key = entry.slice(0, separator).trim();
    const value = entry.slice(separator + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 1110;
const JWT_SECRET = process.env.JWT_SECRET;
const MONGODB_URI = process.env.MONGODB_URI;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN;
const ADMIN_API_KEY = process.env.ADMIN_API_KEY;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be configured with at least 32 characters.');
}
if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is required. Configure it in .env or your hosting environment.');
}

app.disable('x-powered-by');
app.use(cors(CLIENT_ORIGIN ? { origin: CLIENT_ORIGIN } : {}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(express.static(__dirname));

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });

// Schemas
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  createdAt: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: String,
  price: { type: Number, required: true },
  originalPrice: Number,
  discount: Number,
  category: { type: String, required: true },
  image: String,
  description: String,
  sizes: [String],
  colors: [String],
  rating: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },
  inStock: { type: Boolean, default: true }
});

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    quantity: { type: Number, default: 1 },
    size: String,
    color: String
  }]
});

const wishlistSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }]
});

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    quantity: Number,
    price: Number,
    size: String,
    color: String
  }],
  totalAmount: Number,
  status: { type: String, default: 'pending' },
  shippingAddress: {
    name: String,
    phone: String,
    address: String,
    city: String,
    state: String,
    pincode: String
  },
  createdAt: { type: Date, default: Date.now }
});

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Models
const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);
const Cart = mongoose.model('Cart', cartSchema);
const Wishlist = mongoose.model('Wishlist', wishlistSchema);
const Order = mongoose.model('Order', orderSchema);
const Contact = mongoose.model('Contact', contactSchema);

// Authentication helpers
const TOKEN_OPTIONS = { expiresIn: '1h', issuer: 'myntra-website-api', audience: 'myntra-website-client' };

function createAccessToken(user) {
  return jwt.sign({ id: user._id.toString(), email: user.email }, JWT_SECRET, TOKEN_OPTIONS);
}

function authenticateToken(req, res, next) {
  const [scheme, token] = String(req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET, {
      issuer: TOKEN_OPTIONS.issuer,
      audience: TOKEN_OPTIONS.audience
    });
    return next();
  } catch {
    return res.status(401).json({ message: 'Session expired or token is invalid. Please log in again.' });
  }
}

// Basic per-process throttling; use a shared store when running multiple instances.
const loginAttempts = new Map();
function limitLoginAttempts(req, res, next) {
  const key = String(req.body.email || req.ip).trim().toLowerCase();
  const now = Date.now();
  const record = loginAttempts.get(key);
  if (record && record.resetAt > now && record.count >= 10) {
    return res.status(429).json({ message: 'Too many login attempts. Try again in 15 minutes.' });
  }
  if (!record || record.resetAt <= now) loginAttempts.set(key, { count: 1, resetAt: now + 900000 });
  else record.count += 1;
  return next();
}

// ===== AUTH ROUTES =====
app.post('/api/auth/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ message: 'Name must contain between 2 and 80 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({ message: 'Password must contain between 8 and 72 characters.' });
    }

    if (await User.findOne({ email })) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword });
    return res.status(201).json({
      message: 'Account created successfully.',
      token: createAccessToken(user),
      expiresIn: 3600,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    console.error('Registration error:', error.message);
    return res.status(500).json({ message: 'Unable to create your account right now.' });
  }
});

app.post('/api/auth/login', limitLoginAttempts, async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });

    const user = await User.findOne({ email }).select('+password');
    const validPassword = user && await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ message: 'Invalid email or password.' });

    return res.json({
      message: 'Login successful.',
      token: createAccessToken(user),
      expiresIn: 3600,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ message: 'Unable to log in right now.' });
  }
});

// ===== PRODUCT ROUTES =====
app.get('/api/products', async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice } = req.query;
    let filter = {};
    
    if (category) filter.category = category;
    if (search) filter.name = { $regex: String(search).replace(/[.*+?^${}()|[\\]\\]/g, '\\if (search) filter.name = { $regex: search, $options: 'i' };'), $options: 'i' };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const products = await Product.find(filter);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching products', error: err.message });
  }
});

app.delete('/api/products/:id', requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    return res.json({ message: 'Product deleted successfully.' });
  } catch {
    return res.status(400).json({ message: 'Invalid product ID.' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching product', error: err.message });
  }
});

function requireAdmin(req, res, next) {
  if (!ADMIN_API_KEY) return res.status(503).json({ message: 'Admin access is not configured on the server.' });
  if (req.get('x-admin-key') !== ADMIN_API_KEY) return res.status(403).json({ message: 'Admin authorization required.' });
  return next();
}

app.post('/api/products', requireAdmin, async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.status(201).json({ message: 'Product added successfully', product });
  } catch (err) {
    res.status(500).json({ message: 'Error adding product', error: err.message });
  }
});

// ===== CART ROUTES =====
app.get('/api/cart', authenticateToken, async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
    if (!cart) {
      cart = new Cart({ userId: req.user.id, items: [] });
      await cart.save();
    }
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching cart', error: err.message });
  }
});

app.post('/api/cart', authenticateToken, async (req, res) => {
  try {
    const { productId, quantity, size, color } = req.body;
    const amount = Number(quantity);
    if (!mongoose.isValidObjectId(productId) || !Number.isInteger(amount) || amount < 1 || amount > 20) {
      return res.status(400).json({ message: 'A valid product and quantity between 1 and 20 are required.' });
    }
    if (!await Product.exists({ _id: productId, inStock: true })) {
      return res.status(404).json({ message: 'Product is unavailable.' });
    }
    let cart = await Cart.findOne({ userId: req.user.id });
    
    if (!cart) {
      cart = new Cart({ userId: req.user.id, items: [] });
    }

    const existingItem = cart.items.find(item => 
      item.productId.toString() === productId && item.size === size && item.color === color
    );

    if (existingItem) {
      existingItem.quantity = Math.min(20, existingItem.quantity + amount);
    } else {
      cart.items.push({ productId, quantity: amount, size: String(size || ''), color: String(color || '') });
    }

    await cart.save();
    await cart.populate('items.productId');
    res.json({ message: 'Item added to cart', cart });
  } catch (err) {
    res.status(500).json({ message: 'Error adding to cart', error: err.message });
  }
});

app.patch('/api/cart/:itemId', authenticateToken, async (req, res) => {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({ message: 'Quantity must be between 1 and 20.' });
    }
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(404).json({ message: 'Cart not found.' });
    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Cart item not found.' });
    item.quantity = quantity;
    await cart.save();
    return res.json({ message: 'Cart quantity updated.', cart });
  } catch (err) {
    return res.status(400).json({ message: 'Unable to update cart item.' });
  }
});

app.delete('/api/cart/:itemId', authenticateToken, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(404).json({ message: 'Cart not found.' });
    cart.items = cart.items.filter(item => item._id.toString() !== req.params.itemId);
    await cart.save();
    res.json({ message: 'Item removed from cart', cart });
  } catch (err) {
    res.status(500).json({ message: 'Error removing from cart', error: err.message });
  }
});

// ===== WISHLIST ROUTES =====
app.get('/api/wishlist', authenticateToken, async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.user.id }).populate('products');
    if (!wishlist) {
      wishlist = new Wishlist({ userId: req.user.id, products: [] });
      await wishlist.save();
    }
    res.json(wishlist);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching wishlist', error: err.message });
  }
});

app.post('/api/wishlist', authenticateToken, async (req, res) => {
  try {
    const { productId } = req.body;
    let wishlist = await Wishlist.findOne({ userId: req.user.id });
    
    if (!wishlist) {
      wishlist = new Wishlist({ userId: req.user.id, products: [] });
    }

    if (!mongoose.isValidObjectId(productId) || !await Product.exists({ _id: productId })) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    if (!wishlist.products.some(id => id.toString() === String(productId))) {
      wishlist.products.push(productId);
      await wishlist.save();
    }

    await wishlist.populate('products');
    res.json({ message: 'Item added to wishlist', wishlist });
  } catch (err) {
    res.status(500).json({ message: 'Error adding to wishlist', error: err.message });
  }
});

app.delete('/api/wishlist/:productId', authenticateToken, async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.user.id });
    if (!wishlist) return res.status(404).json({ message: 'Wishlist not found.' });
    wishlist.products = wishlist.products.filter(id => id.toString() !== req.params.productId);
    await wishlist.save();
    res.json({ message: 'Item removed from wishlist', wishlist });
  } catch (err) {
    res.status(500).json({ message: 'Error removing from wishlist', error: err.message });
  }
});

// ===== ORDER ROUTES =====
app.post('/api/orders', authenticateToken, async (req, res) => {
  try {
    const { shippingAddress } = req.body;
    const required = ['name', 'phone', 'address', 'city', 'state', 'pincode'];
    if (!shippingAddress || required.some(key => !String(shippingAddress[key] || '').trim())) {
      return res.status(400).json({ message: 'Complete delivery address details are required.' });
    }
    if (!/^\\d{10}$/.test(String(shippingAddress.phone)) || !/^\\d{6}$/.test(String(shippingAddress.pincode))) {
      return res.status(400).json({ message: 'Enter a valid 10-digit phone number and 6-digit PIN code.' });
    }
    const cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
    if (!cart || !cart.items.length) return res.status(400).json({ message: 'Your cart is empty.' });
    const items = cart.items.map(item => {
      if (!item.productId || !item.productId.inStock) throw new Error('A product in your cart is unavailable.');
      return { productId: item.productId._id, quantity: item.quantity, price: item.productId.price, size: item.size, color: item.color };
    });
    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0) + 99;
    const order = await Order.create({ userId: req.user.id, items, totalAmount, shippingAddress });
    cart.items = [];
    await cart.save();
    return res.status(201).json({ message: 'Order placed successfully.', order });
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Unable to place order.' });
  }
});

app.get('/api/orders', authenticateToken, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).populate('items.productId').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching orders', error: err.message });
  }
});

// ===== CONTACT ROUTE =====
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    const contact = new Contact({ name, email, message });
    await contact.save();
    res.json({ message: 'Message sent successfully!' });
  } catch (err) {
    res.status(500).json({ message: 'Error sending message', error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Myntra website and API running on http://localhost:${PORT}`);
});

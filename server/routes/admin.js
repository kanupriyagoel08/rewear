const r = require('express').Router();
const User = require('../models/User');
const Item = require('../models/Item');
const Swap = require('../models/Swap');
const { auth, admin } = require('../middleware/auth');

r.use(auth, admin);

r.get('/stats', async (req, res) => {
  const [users, items, swaps, completed, reported] = await Promise.all([
    User.countDocuments(), Item.countDocuments(), Swap.countDocuments(),
    Swap.countDocuments({ status: 'accepted' }), Item.countDocuments({ 'reports.0': { $exists: true } }),
  ]);
  res.json({ users, items, swaps, completed, reported });
});

r.get('/users', async (req, res) => res.json(await User.find().select('-password -wishlist').sort('-createdAt')));

r.patch('/users/:id/ban', async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) return res.status(404).json({ message: 'User not found' });
  if (u.role === 'admin') return res.status(400).json({ message: "Admins can't be suspended" });
  u.banned = !u.banned;
  await u.save();
  res.json({ _id: u._id, banned: u.banned });
});

r.get('/reports', async (req, res) => {
  res.json(await Item.find({ 'reports.0': { $exists: true } }).populate('owner', 'name email').populate('reports.by', 'name'));
});

r.patch('/items/:id/dismiss', async (req, res) => {
  await Item.findByIdAndUpdate(req.params.id, { reports: [] });
  res.json({ ok: true });
});

module.exports = r;

const r = require('express').Router();
const Item = require('../models/Item');
const Swap = require('../models/Swap');
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const view = (q) => q.select('-reports').populate('owner', 'name');

r.get('/', async (req, res) => {
  const { q, category, type, size, condition, page = 1 } = req.query;
  const f = { status: 'available' };
  if (category) f.category = category;
  if (type) f.type = type;
  if (size) f.size = size;
  if (condition) f.condition = condition;
  if (q) f.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const limit = 12;
  const [items, total] = await Promise.all([
    view(Item.find(f).sort('-createdAt').skip((Math.max(+page, 1) - 1) * limit).limit(limit)),
    Item.countDocuments(f),
  ]);
  res.json({ items, pages: Math.ceil(total / limit) });
});

r.get('/mine', auth, async (req, res) => {
  res.json(await view(Item.find({ owner: req.user._id }).sort('-createdAt')));
});

r.get('/:id', async (req, res) => {
  const item = await view(Item.findById(req.params.id));
  if (!item) return res.status(404).json({ message: 'Item not found' });
  res.json(item);
});

r.post('/', auth, upload.array('images', 4), async (req, res) => {
  const { title, description, category, size, condition, type, price } = req.body;
  if (!title || !category) return res.status(400).json({ message: 'Title and category are required' });
  if (!req.files?.length) return res.status(400).json({ message: 'Add at least one photo' });
  const item = await Item.create({
    owner: req.user._id, title, description, category, size, condition, type,
    price: type === 'resale' ? Math.max(+price || 0, 0) : 0,
    images: req.files.map((f) => '/uploads/' + f.filename),
  });
  res.status(201).json(item);
});

r.delete('/:id', auth, async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  if (!item.owner.equals(req.user._id) && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Not allowed' });
  await Swap.updateMany({ status: 'pending', $or: [{ item: item._id }, { offeredItem: item._id }] }, { status: 'cancelled' });
  await item.deleteOne();
  res.json({ ok: true });
});

r.post('/:id/report', auth, async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  if (item.owner.equals(req.user._id)) return res.status(400).json({ message: "You can't report your own item" });
  if (item.reports.some((x) => x.by.equals(req.user._id))) return res.status(409).json({ message: 'You already reported this item' });
  if (!req.body.reason?.trim()) return res.status(400).json({ message: 'Tell us what is wrong with this listing' });
  item.reports.push({ by: req.user._id, reason: req.body.reason.trim() });
  await item.save();
  res.json({ ok: true });
});

module.exports = r;

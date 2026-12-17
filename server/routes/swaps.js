const r = require('express').Router();
const Item = require('../models/Item');
const Swap = require('../models/Swap');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const load = (q) =>
  q.populate('item', 'title images type price').populate('offeredItem', 'title images')
    .populate('requester', 'name email').populate('owner', 'name email').sort('-createdAt');

r.post('/', auth, async (req, res) => {
  const { itemId, offeredItemId, message } = req.body;
  const item = await Item.findById(itemId);
  if (!item || item.status !== 'available') return res.status(404).json({ message: 'This item is no longer available' });
  if (item.owner.equals(req.user._id)) return res.status(400).json({ message: "You can't request your own item" });
  if (await Swap.findOne({ item: itemId, requester: req.user._id, status: 'pending' }))
    return res.status(409).json({ message: 'You already have a pending request for this item' });
  let offered = null;
  if (offeredItemId) {
    offered = await Item.findOne({ _id: offeredItemId, owner: req.user._id, status: 'available' });
    if (!offered) return res.status(400).json({ message: 'The item you offered is not available' });
  }
  const swap = await Swap.create({
    item: item._id, owner: item.owner, requester: req.user._id, offeredItem: offered?._id, message,
  });
  res.status(201).json(swap);
});

r.get('/incoming', auth, async (req, res) => res.json(await load(Swap.find({ owner: req.user._id }))));
r.get('/outgoing', auth, async (req, res) => res.json(await load(Swap.find({ requester: req.user._id }))));

r.patch('/:id', auth, async (req, res) => {
  const { status } = req.body;
  const swap = await Swap.findById(req.params.id);
  if (!swap) return res.status(404).json({ message: 'Request not found' });
  if (swap.status !== 'pending') return res.status(400).json({ message: 'This request is already closed' });

  if (status === 'cancelled' && swap.requester.equals(req.user._id)) {
    swap.status = 'cancelled';
  } else if (['accepted', 'rejected'].includes(status) && swap.owner.equals(req.user._id)) {
    swap.status = status;
    if (status === 'accepted') {
      const ids = [swap.item, swap.offeredItem].filter(Boolean);
      await Item.updateMany({ _id: { $in: ids } }, { status: 'swapped' });
      await Swap.updateMany({ _id: { $ne: swap._id }, status: 'pending', item: { $in: ids } }, { status: 'rejected' });
      await User.updateMany({ _id: { $in: [swap.owner, swap.requester] } }, { $inc: { points: 10 } });
    }
  } else {
    return res.status(403).json({ message: 'Not allowed' });
  }
  await swap.save();
  res.json(swap);
});

module.exports = r;

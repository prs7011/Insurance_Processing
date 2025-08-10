// routes/policies.js
const express = require('express');
const router = express.Router();
const Policy = require('../models/Policy');
const User = require('../models/User');
const mongoose = require('mongoose');

// Search by username (firstname or email)
router.get('/search', async (req, res) => {
  const q = req.query.q;
  if (!q) return res.status(400).send({ error: 'q query required' });

  // find user(s) first
  const users = await User.find({
    $or: [
      { firstname: new RegExp(q, 'i') },
      { email: new RegExp(q, 'i') }
    ]
  });

  const userIds = users.map(u => u._id);
  const policies = await Policy.find({ user: { $in: userIds } })
    .populate('agent account lob carrier user')
    .lean();

  res.json({ count: policies.length, policies });
});

// Aggregated policy by each user
router.get('/aggregate-by-user', async (req, res) => {
  const agg = await Policy.aggregate([
    {
      $group: {
        _id: '$user',
        policyCount: { $sum: 1 },
        totalPremium: { $sum: { $ifNull: ['$premium_amount', 0] } }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $project: {
        userId: '$_id',
        'user.firstname': 1,
        'user.email': 1,
        policyCount: 1,
        totalPremium: 1
      }
    }
  ]);
  res.json(agg);
});

module.exports = router;

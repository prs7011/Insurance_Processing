// routes/policies.js
const express = require('express');
const router = express.Router();
const Policy = require('../models/Policy');
const User = require('../models/User');
const mongoose = require('mongoose');
// Ensure referenced models are registered before populate is used
require('../models/Agent');
require('../models/Account');
require('../models/Lob');
require('../models/Carrier');

// Search by username (firstname or email)
router.get('/search', async (req, res) => {
  try {
    const q = req.query.q;
    if (!q) return res.status(400).json({ error: 'q query required' });

    console.log('Searching for query:', q);

    // find user(s) first - search in multiple fields
    const users = await User.find({
      $or: [
        { firstname: new RegExp(q, 'i') },
        { email: new RegExp(q, 'i') },
        { address: new RegExp(q, 'i') },
        { city: new RegExp(q, 'i') },
        { state: new RegExp(q, 'i') },
        { phone: new RegExp(q, 'i') },
        { applicantId: new RegExp(q, 'i') }
      ]
    });

    console.log('Found users:', users.length, users.map(u => ({ firstname: u.firstname, email: u.email })));

    if (users.length === 0) {
      return res.json({ 
        count: 0, 
        policies: [],
        message: `No users found matching "${q}"`,
        searchQuery: q
      });
    }

    const userIds = users.map(u => u._id);
    console.log('User IDs to search for policies:', userIds);

    const policies = await Policy.find({ user: { $in: userIds } })
      .populate('agent account lob carrier user')
      .lean();

    console.log('Found policies:', policies.length);

    // Also search in policies directly
    const directPolicySearch = await Policy.find({
      $or: [
        { policy_number: new RegExp(q, 'i') },
        { policy_type: new RegExp(q, 'i') },
        { policy_mode: new RegExp(q, 'i') }
      ]
    }).populate('agent account lob carrier user').lean();

    console.log('Direct policy search results:', directPolicySearch.length);

    // Combine results and remove duplicates
    const allPolicies = [...policies, ...directPolicySearch];
    const uniquePolicies = allPolicies.filter((policy, index, self) => 
      index === self.findIndex(p => p._id.toString() === policy._id.toString())
    );

    res.json({ 
      count: uniquePolicies.length, 
      policies: uniquePolicies,
      searchQuery: q,
      usersFound: users.length,
      directPolicyMatches: directPolicySearch.length,
      message: uniquePolicies.length > 0 ? 'Policies found' : 'No policies found matching the search criteria'
    });
  } catch (error) {
    console.error('Error in policy search:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message,
      searchQuery: req.query.q
    });
  }
});

// Get all users (for debugging)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({}, 'firstname email').lean();
    res.json({ 
      count: users.length, 
      users,
      message: 'All users retrieved'
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Aggregated policy by each user
router.get('/aggregate-by-user', async (req, res) => {
  try {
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
  } catch (error) {
    console.error('Error in aggregate query:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message
    });
  }
});

module.exports = router;

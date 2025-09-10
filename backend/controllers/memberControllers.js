const Member = require('../models/Member');
const { memberValidation, memberUpdateValidation, planUpdateValidation, statsUpdateValidation } = require('../utils/validation');

// Helper function to calculate plan expiration date
const calculateExpirationDate = (startDate, planType) => {
  const start = new Date(startDate);
  const expiration = new Date(start);
  
  switch (planType) {
    case 'monthly':
      expiration.setMonth(expiration.getMonth() + 1);
      break;
    case 'quarterly':
      expiration.setMonth(expiration.getMonth() + 3);
      break;
    case 'annual':
      expiration.setFullYear(expiration.getFullYear() + 1);
      break;
    default:
      throw new Error('Invalid plan type');
  }
  
  return expiration;
};

// Helper function to determine member status based on plan expiration
const determineMemberStatus = (expirationDate) => {
  const now = new Date();
  const expiration = new Date(expirationDate);
  
  if (expiration < now) {
    return 'expired';
  }
  return 'active';
};

// Get all members for the logged-in gym owner
const getAllMembers = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search = '', 
      status = '', 
      planType = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = { gymOwnerId: req.user.id };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) {
      query.status = status;
    }
    
    if (planType) {
      query['plan.type'] = planType;
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const members = await Member.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    // Get total count for pagination
    const total = await Member.countDocuments(query);

    // Update member status based on plan expiration
    const updatedMembers = members.map(member => {
      const memberObj = member.toObject();
      memberObj.status = determineMemberStatus(memberObj.plan.expirationDate);
      return memberObj;
    });

    res.status(200).json({
      success: true,
      data: {
        members: updatedMembers,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalMembers: total,
          hasNextPage: page < Math.ceil(total / limit),
          hasPrevPage: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all members error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get single member by ID
const getMemberById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const member = await Member.findOne({ 
      _id: id, 
      gymOwnerId: req.user.id 
    });
    
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    // Update status based on plan expiration
    const memberObj = member.toObject();
    memberObj.status = determineMemberStatus(memberObj.plan.expirationDate);

    res.status(200).json({
      success: true,
      data: { member: memberObj }
    });
  } catch (error) {
    console.error('Get member by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Create new member
const createMember = async (req, res) => {
  try {
    // Validate input
    const { error } = memberValidation(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const memberData = req.body;

    // Check if member with same email already exists for this gym owner
    const existingMember = await Member.findOne({
      email: memberData.email,
      gymOwnerId: req.user.id
    });

    if (existingMember) {
      return res.status(409).json({
        success: false,
        message: 'Member with this email already exists'
      });
    }

    // Calculate plan expiration date
    const planStartDate = memberData.plan.startDate || new Date();
    const expirationDate = calculateExpirationDate(planStartDate, memberData.plan.type);

    // Create member object
    const member = new Member({
      ...memberData,
      gymOwnerId: req.user.id,
      plan: {
        ...memberData.plan,
        startDate: planStartDate,
        expirationDate: expirationDate
      },
      status: 'active'
    });

    await member.save();

    res.status(201).json({
      success: true,
      message: 'Member created successfully',
      data: { member }
    });
  } catch (error) {
    console.error('Create member error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: errors.join(', ')
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Update member
const updateMember = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate input
    const { error } = memberUpdateValidation(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    // Find member
    const member = await Member.findOne({ 
      _id: id, 
      gymOwnerId: req.user.id 
    });
    
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    // Check if email is being updated and already exists
    if (req.body.email && req.body.email !== member.email) {
      const existingMember = await Member.findOne({
        email: req.body.email,
        gymOwnerId: req.user.id,
        _id: { $ne: id }
      });

      if (existingMember) {
        return res.status(409).json({
          success: false,
          message: 'Member with this email already exists'
        });
      }
    }

    // Update member
    const updatedMember = await Member.findByIdAndUpdate(
      id,
      { 
        ...req.body,
        updatedAt: new Date()
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Member updated successfully',
      data: { member: updatedMember }
    });
  } catch (error) {
    console.error('Update member error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: errors.join(', ')
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Update member plan
const updateMemberPlan = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate input
    const { error } = planUpdateValidation(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    // Find member
    const member = await Member.findOne({ 
      _id: id, 
      gymOwnerId: req.user.id 
    });
    
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    // Calculate new expiration date
    const planStartDate = req.body.startDate || new Date();
    const expirationDate = calculateExpirationDate(planStartDate, req.body.type);

    // Update plan
    const updatedMember = await Member.findByIdAndUpdate(
      id,
      { 
        plan: {
          type: req.body.type,
          startDate: planStartDate,
          expirationDate: expirationDate,
          amount: req.body.amount
        },
        status: 'active',
        updatedAt: new Date()
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Member plan updated successfully',
      data: { member: updatedMember }
    });
  } catch (error) {
    console.error('Update member plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Update member physical stats
const updateMemberStats = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate input
    const { error } = statsUpdateValidation(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    // Find member
    const member = await Member.findOne({ 
      _id: id, 
      gymOwnerId: req.user.id 
    });
    
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    // Update physical stats
    const updatedMember = await Member.findByIdAndUpdate(
      id,
      { 
        physicalStats: {
          height: req.body.height,
          weight: req.body.weight,
          lastUpdated: new Date()
        },
        updatedAt: new Date()
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Member physical stats updated successfully',
      data: { member: updatedMember }
    });
  } catch (error) {
    console.error('Update member stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Delete member
const deleteMember = async (req, res) => {
  try {
    const { id } = req.params;
    
    const member = await Member.findOneAndDelete({ 
      _id: id, 
      gymOwnerId: req.user.id 
    });
    
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Member deleted successfully'
    });
  } catch (error) {
    console.error('Delete member error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get members with expiring plans
const getExpiringMembers = async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const currentDate = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + parseInt(days));

    const expiringMembers = await Member.find({
      gymOwnerId: req.user.id,
      'plan.expirationDate': {
        $gte: currentDate,
        $lte: futureDate
      },
      status: { $ne: 'suspended' }
    }).sort({ 'plan.expirationDate': 1 });

    res.status(200).json({
      success: true,
      data: {
        members: expiringMembers,
        count: expiringMembers.length
      }
    });
  } catch (error) {
    console.error('Get expiring members error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get gym statistics
const getGymStats = async (req, res) => {
  try {
    const gymOwnerId = req.user.id;
    const currentDate = new Date();
    const currentMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);

    // Get total members
    const totalMembers = await Member.countDocuments({ gymOwnerId });

    // Get active members (not expired or suspended)
    const activeMembers = await Member.countDocuments({
      gymOwnerId,
      status: 'active',
      'plan.expirationDate': { $gte: currentDate }
    });

    // Get expired members
    const expiredMembers = await Member.countDocuments({
      gymOwnerId,
      'plan.expirationDate': { $lt: currentDate }
    });

    // Get suspended members
    const suspendedMembers = await Member.countDocuments({
      gymOwnerId,
      status: 'suspended'
    });

    // Get members expiring in next 7 days
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const expiringSoon = await Member.countDocuments({
      gymOwnerId,
      'plan.expirationDate': {
        $gte: currentDate,
        $lte: futureDate
      },
      status: { $ne: 'suspended' }
    });

    // Get this month's revenue
    const thisMonthRevenue = await Member.aggregate([
      {
        $match: {
          gymOwnerId: req.user._id,
          'plan.startDate': { $gte: currentMonth }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$plan.amount' }
        }
      }
    ]);

    // Get monthly revenue for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    
    const monthlyRevenue = await Member.aggregate([
      {
        $match: {
          gymOwnerId: req.user._id,
          'plan.startDate': { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$plan.startDate' },
            month: { $month: '$plan.startDate' }
          },
          revenue: { $sum: '$plan.amount' },
          newMembers: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Get plan type distribution
    const planDistribution = await Member.aggregate([
      {
        $match: { gymOwnerId: req.user._id }
      },
      {
        $group: {
          _id: '$plan.type',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalMembers,
          activeMembers,
          expiredMembers,
          suspendedMembers,
          expiringSoon,
          thisMonthRevenue: thisMonthRevenue[0]?.totalRevenue || 0
        },
        monthlyRevenue,
        planDistribution
      }
    });
  } catch (error) {
    console.error('Get gym stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Bulk update member status
const bulkUpdateStatus = async (req, res) => {
  try {
    const { memberIds, status } = req.body;

    if (!memberIds || !Array.isArray(memberIds) || memberIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Member IDs array is required'
      });
    }

    if (!['active', 'suspended', 'expired'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be active, suspended, or expired'
      });
    }

    // Update members belonging to this gym owner
    const result = await Member.updateMany(
      {
        _id: { $in: memberIds },
        gymOwnerId: req.user.id
      },
      {
        status: status,
        updatedAt: new Date()
      }
    );

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} members updated successfully`,
      data: {
        modifiedCount: result.modifiedCount
      }
    });
  } catch (error) {
    console.error('Bulk update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAllMembers,
  getMemberById,
  createMember,
  updateMember,
  updateMemberPlan,
  updateMemberStats,
  deleteMember,
  getExpiringMembers,
  getGymStats,
  bulkUpdateStatus
};
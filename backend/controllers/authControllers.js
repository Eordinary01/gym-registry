const GymOwner = require('../models/GymOwner');
const { registerValidation, loginValidation } = require('../utils/validation');
const { generateToken } = require('../utils/jwt');

// Register gym owner
const register = async (req, res) => {
  try {
    // Validate input
    const { error } = registerValidation(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const { email, password, gymName, ownerName, phoneNumber, address } = req.body;

    // Check if user already exists
    const existingOwner = await GymOwner.findOne({ email });
    if (existingOwner) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Create new gym owner
    const gymOwner = new GymOwner({
      email,
      password,
      gymName,
      ownerName,
      phoneNumber,
      address
    });

    await gymOwner.save();

    // Generate token
    const token = generateToken({ id: gymOwner._id });

    res.status(201).json({
      success: true,
      message: 'Gym owner registered successfully',
      data: {
        gymOwner,
        token
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Login gym owner
const login = async (req, res) => {
  try {
    // Validate input
    const { error } = loginValidation(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const { email, password } = req.body;

    // Find gym owner
    const gymOwner = await GymOwner.findOne({ email }).select('+password');
    if (!gymOwner) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if account is active
    if (!gymOwner.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact support.'
      });
    }

    // Verify password
    const isPasswordValid = await gymOwner.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate token
    const token = generateToken({ id: gymOwner._id });

    // Remove password from response
    gymOwner.password = undefined;

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        gymOwner,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get current user
const getMe = async (req, res) => {
  try {
    const gymOwner = await GymOwner.findById(req.user.id);
    
    res.status(200).json({
      success: true,
      data: {
        gymOwner
      }
    });
  } catch (error) {
    console.error('GetMe error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Logout (client-side token removal)
const logout = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logout successful. Please remove the token from client side.'
  });
};

module.exports = {
  register,
  login,
  getMe,
  logout
};

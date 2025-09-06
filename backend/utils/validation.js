const Joi = require('joi');

const registerValidation = (data) => {
  const schema = Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .min(6)
      .required()
      .messages({
        'string.min': 'Password must be at least 6 characters long',
        'any.required': 'Password is required'
      }),
    gymName: Joi.string()
      .max(100)
      .required()
      .messages({
        'string.max': 'Gym name cannot exceed 100 characters',
        'any.required': 'Gym name is required'
      }),
    ownerName: Joi.string()
      .max(50)
      .required()
      .messages({
        'string.max': 'Owner name cannot exceed 50 characters',
        'any.required': 'Owner name is required'
      }),
    phoneNumber: Joi.string()
      .pattern(/^\d{10}$/)
      .required()
      .messages({
        'string.pattern.base': 'Please provide a valid 10-digit phone number',
        'any.required': 'Phone number is required'
      }),
    address: Joi.string()
      .max(200)
      .required()
      .messages({
        'string.max': 'Address cannot exceed 200 characters',
        'any.required': 'Address is required'
      })
  });

  return schema.validate(data);
};

const loginValidation = (data) => {
  const schema = Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .required()
      .messages({
        'any.required': 'Password is required'
      })
  });

  return schema.validate(data);
};

module.exports = {
  registerValidation,
  loginValidation
};

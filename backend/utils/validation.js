const Joi = require("joi");

const registerValidation = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Please provide a valid email address",
      "any.required": "Email is required",
    }),
    password: Joi.string().min(6).required().messages({
      "string.min": "Password must be at least 6 characters long",
      "any.required": "Password is required",
    }),
    gymName: Joi.string().max(100).required().messages({
      "string.max": "Gym name cannot exceed 100 characters",
      "any.required": "Gym name is required",
    }),
    ownerName: Joi.string().max(50).required().messages({
      "string.max": "Owner name cannot exceed 50 characters",
      "any.required": "Owner name is required",
    }),
    phoneNumber: Joi.string()
      .pattern(/^\d{10}$/)
      .required()
      .messages({
        "string.pattern.base": "Please provide a valid 10-digit phone number",
        "any.required": "Phone number is required",
      }),
    address: Joi.string().max(200).required().messages({
      "string.max": "Address cannot exceed 200 characters",
      "any.required": "Address is required",
    }),
  });

  return schema.validate(data);
};

const loginValidation = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Please provide a valid email address",
      "any.required": "Email is required",
    }),
    password: Joi.string().required().messages({
      "any.required": "Password is required",
    }),
  });

  return schema.validate(data);
};
const memberValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().max(50).required().messages({
      "string.max": "Name cannot exceed 50 characters",
      "any.required": "Name is required",
    }),
    email: Joi.string().email().required().messages({
      "string.email": "Please provide a valid email address",
      "any.required": "Email is required",
    }),
    phoneNumber: Joi.string()
      .pattern(/^\d{10}$/)
      .required()
      .messages({
        "string.pattern.base": "Please provide a valid 10-digit phone number",
        "any.required": "Phone number is required",
      }),
    address: Joi.string().max(200).required().messages({
      "string.max": "Address cannot exceed 200 characters",
      "any.required": "Address is required",
    }),
    dateOfBirth: Joi.date().max("now").required().messages({
      "date.max": "Date of birth cannot be in the future",
      "any.required": "Date of birth is required",
    }),
    gender: Joi.string().valid("Male", "Female", "Other").required().messages({
      "any.only": "Gender must be Male, Female, or Other",
      "any.required": "Gender is required",
    }),
    startDate: Joi.date()
      .default(() => new Date())
      .messages({
        "date.base": "Please provide a valid start date",
      }),
    plan: Joi.object({
      type: Joi.string()
        .valid("monthly", "quarterly", "annual")
        .required()
        .messages({
          "any.only": "Plan type must be monthly, quarterly, or annual",
          "any.required": "Plan type is required",
        }),
      startDate: Joi.date()
        .default(() => new Date())
        .messages({
          "date.base": "Please provide a valid plan start date",
        }),
      amount: Joi.number().min(0).required().messages({
        "number.min": "Plan amount cannot be negative",
        "any.required": "Plan amount is required",
      }),
    }).required(),
    physicalStats: Joi.object({
      height: Joi.number().min(50).max(300).required().messages({
        "number.min": "Height must be at least 50 cm",
        "number.max": "Height cannot exceed 300 cm",
        "any.required": "Height is required",
      }),
      weight: Joi.number().min(20).max(500).required().messages({
        "number.min": "Weight must be at least 20 kg",
        "number.max": "Weight cannot exceed 500 kg",
        "any.required": "Weight is required",
      }),
    }).required(),
    status: Joi.string()
      .valid("active", "expired", "suspended")
      .default("active"),
  });

  return schema.validate(data);
};

const memberUpdateValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().max(50),
    email: Joi.string().email(),
    phoneNumber: Joi.string().pattern(/^\d{10}$/),
    address: Joi.string().max(200),
    dateOfBirth: Joi.date().max("now"),
    gender: Joi.string().valid("Male", "Female", "Other"),
    startDate: Joi.date(),
    status: Joi.string().valid("active", "expired", "suspended"),
  });

  return schema.validate(data);
};

const planUpdateValidation = (data) => {
  const schema = Joi.object({
    type: Joi.string()
      .valid("monthly", "quarterly", "annual")
      .required()
      .messages({
        "any.only": "Plan type must be monthly, quarterly, or annual",
        "any.required": "Plan type is required",
      }),
    startDate: Joi.date().default(() => new Date()),
    amount: Joi.number().min(0).required().messages({
      "number.min": "Plan amount cannot be negative",
      "any.required": "Plan amount is required",
    }),
  });

  return schema.validate(data);
};

const statsUpdateValidation = (data) => {
  const schema = Joi.object({
    height: Joi.number().min(50).max(300).required().messages({
      "number.min": "Height must be at least 50 cm",
      "number.max": "Height cannot exceed 300 cm",
      "any.required": "Height is required",
    }),
    weight: Joi.number().min(20).max(500).required().messages({
      "number.min": "Weight must be at least 20 kg",
      "number.max": "Weight cannot exceed 500 kg",
      "any.required": "Weight is required",
    }),
  });

  return schema.validate(data);
};

module.exports = {
  registerValidation,
  loginValidation,
  memberValidation,
  memberUpdateValidation,
  planUpdateValidation,
  statsUpdateValidation,
};

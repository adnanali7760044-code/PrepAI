
const Joi = require("joi");

const email = Joi.string()
    .trim()
    .lowercase()
    .email()
    .max(254)
    .required()
    .messages({
        "string.email": "Enter a valid email address, like name@gmail.com.",
        "string.base": "Enter a valid email address, like name@gmail.com.",
        "string.empty": "Email is required.",
        "string.max": "Email cannot exceed 254 characters.",
        "any.required": "Email is required."
    });

const PASSWORD_RULE = "Use at least 8 characters, with a letter and a number.";
const password = Joi.string()
    .min(8)
    .max(128)
    .pattern(/[A-Za-z]/)
    .pattern(/[0-9]/)
    .required()
    .messages({
        "string.base": PASSWORD_RULE,
        "string.empty": "Password is required.",
        "string.min": PASSWORD_RULE,
        "string.max": "Password cannot exceed 128 characters.",
        "string.pattern.base": PASSWORD_RULE,
        "any.required": "Password is required."
    });

const confirmPassword = Joi.any()
    .valid(Joi.ref("password"))
    .required()
    .messages({
        "any.only": "The passwords don't match.",
        "any.required": "Confirm your password."
    });

const code = Joi.string()
    .pattern(/^[0-9]{6}$/)
    .required()
    .messages({
        "string.base": "Enter the 6-digit code.",
        "string.empty": "Enter the 6-digit code.",
        "string.pattern.base": "Enter the 6-digit code.",
        "any.required": "Enter the 6-digit code."
    });

// Sign up.
const userSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .pattern(/^[A-Za-z ]+$/)
        .required()
        .messages({
            "string.pattern.base": "Name must contain only letters and spaces.",
            "string.empty": "Name is required.",
            "string.min": "Name must contain at least 2 characters.",
            "string.max": "Name cannot exceed 100 characters.",
            "any.required": "Name is required."
        }),

    email,
    password,
    confirmPassword
});

const codeSchema = Joi.object({ code });
const forgotPasswordSchema = Joi.object({ email });
const resetPasswordSchema = Joi.object({ password, confirmPassword });

// Only checks the types: login must not explain what is wrong with a password.
const loginSchema = Joi.object({
    email: Joi.string().trim().max(254).required(),
    password: Joi.string().max(1024).required()
});

module.exports = {
    codeSchema,
    forgotPasswordSchema,
    loginSchema,
    resetPasswordSchema,
    userSchema
};

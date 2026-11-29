import { body, query, param, validationResult } from 'express-validator';

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

export const validateRegister = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required'),
  body('phone')
    .optional()
    .matches(/^\+?[0-9][0-9\s().-]{7,19}$/)
    .withMessage('Invalid phone number format'),
  handleValidationErrors
];

export const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

export const validateProperty = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required'),
  body('categoryId')
    .isInt({ min: 1 })
    .withMessage('Valid category is required'),
  body('monthlyRent')
    .isFloat({ min: 0 })
    .withMessage('Monthly rent must be a positive number'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required'),
  body('town')
    .trim()
    .notEmpty()
    .withMessage('Town is required'),
  body('bedrooms')
    .isInt({ min: 0, max: 20 })
    .withMessage('Bedrooms must be between 0 and 20'),
  body('bathrooms')
    .isInt({ min: 0, max: 20 })
    .withMessage('Bathrooms must be between 0 and 20'),
  body('status')
    .optional()
    .isIn(['AVAILABLE', 'BOOKED', 'OCCUPIED'])
    .withMessage('Invalid status'),
  body('waterAvailability')
    .optional()
    .isIn(['constant', 'scheduled', 'borehole', 'none'])
    .withMessage('Invalid water availability'),
  body('electricityAvailability')
    .optional()
    .isIn(['constant', 'backup_generator', 'solar', 'none'])
    .withMessage('Invalid electricity availability'),
  handleValidationErrors
];

export const validateCategory = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Category name must be between 2 and 100 characters'),
  body('description')
    .optional()
    .trim(),
  body('icon')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Icon name too long'),
  body('displayOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Display order must be a positive integer'),
  handleValidationErrors
];

export const validateInquiry = [
  body('propertyId')
    .isInt({ min: 1 })
    .withMessage('Valid property ID is required'),
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('phone')
    .matches(/^\+?[0-9][0-9\s().-]{7,19}$/)
    .withMessage('Valid phone number is required'),
  body('email')
    .optional({ checkFalsy: true })
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email format required'),
  body('message')
    .optional({ checkFalsy: true })
    .trim(),
  body('inquiryType')
    .optional()
    .isIn(['general', 'viewing', 'whatsapp'])
    .withMessage('Invalid inquiry type'),
  handleValidationErrors
];

export const validateContact = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('phone')
    .matches(/^\+?[0-9][0-9\s().-]{7,19}$/)
    .withMessage('Valid phone number is required'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required'),
  handleValidationErrors
];

export const validateViewingRequest = [
  body('propertyId')
    .isInt({ min: 1 })
    .withMessage('Valid property ID is required'),
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  body('phone')
    .matches(/^\+?[0-9][0-9\s().-]{7,19}$/)
    .withMessage('Valid phone number is required'),
  body('email')
    .optional({ checkFalsy: true })
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email format required'),
  body('preferredDate')
    .isISO8601()
    .withMessage('Valid date is required (YYYY-MM-DD)'),
  body('preferredTime')
    .optional({ checkFalsy: true })
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Valid time format required (HH:MM)'),
  body('message')
    .optional({ checkFalsy: true })
    .trim(),
  handleValidationErrors
];

export const validatePropertyQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum price must be a positive number'),
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Maximum price must be a positive number'),
  query('bedrooms')
    .optional()
    .isInt({ min: 0, max: 20 })
    .withMessage('Bedrooms must be between 0 and 20'),
  query('status')
    .optional()
    .isIn(['AVAILABLE', 'BOOKED', 'OCCUPIED'])
    .withMessage('Invalid status'),
  query('sortBy')
    .optional()
    .isIn(['created_at', 'monthly_rent', 'views_count', 'title'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC'])
    .withMessage('Sort order must be ASC or DESC'),
  handleValidationErrors
];

export const validateIdParam = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Valid ID is required'),
  handleValidationErrors
];

export const validateSlugParam = [
  param('slug')
    .trim()
    .notEmpty()
    .withMessage('Slug is required'),
  handleValidationErrors
];
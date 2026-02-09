const { body } = require('express-validator');

const loginValidation = [
    body('username')
        .trim()
        .notEmpty()
        .withMessage('Username is required')
        .matches(/^\S+$/)
        .withMessage('Username must not contain spaces')
        .isLength({ min: 3, max: 20 })
        .withMessage('Username must be at least 3 and at most 20 characters long'),

    body('password')
        .trim()
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 4, max: 20 })
        .withMessage('Password must be at least 4 and at most 20 characters long'),
]

const userValidation = [
    body('fullname')
        .trim()
        .notEmpty()
        .withMessage('Fullname is required')
        .matches(/^[A-Za-z\s]+$/)
        .withMessage('Fullname must not contain numbers and special characters')
        .isLength({ min: 4, max: 20 })
        .withMessage('Fullname must be at least 4 and at most 20 characters long'),

    body('username')
        .trim()
        .notEmpty()
        .withMessage('Username is required')
        .matches(/^\S+$/)
        .withMessage('Username must not contain spaces')
        .isLength({ min: 3, max: 20 })
        .withMessage('Username must be at least 3 and at most 20 characters long'),

    body('password')
        .trim()
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 4, max: 20 })
        .withMessage('Password must be at least 4 and at most 20 characters long'),

    body('role')
        .trim()
        .notEmpty()
        .withMessage('Role is required')
        .isIn(['author', 'admin'])
        .withMessage('Role must be author or admin'),
]

const userUpdateValidation = [
    body('fullname')
        .trim()
        .notEmpty()
        .withMessage('Fullname is required')
        .matches(/^[A-Za-z\s]+$/)
        .withMessage('Fullname must not contain numbers and special characters')
        .isLength({ min: 4, max: 20 })
        .withMessage('Fullname must be at least 4 and at most 20 characters long'),

    body('password')
        .optional({ checkFalsy: true })
        .isLength({ min: 4, max: 20 })
        .withMessage('Password must be at least 4 and at most 20 characters long'),

]

const categoryValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required')
        .matches(/^[A-Za-z\s]+$/)
        .withMessage('Name must not contain numbers and special characters')
        .isLength({ min: 3, max: 20 })
        .withMessage('Name must be at least 3 and at most 20 characters long'),

    body('description')
        .isLength({ max: 100 })
        .withMessage('Description can be at most 100 characters long'),
]


const articleValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .matches(/^[A-Za-z\s]+$/)
        .withMessage('Title must not contain numbers and special characters')
        .isLength({ min: 7, max: 20 })
        .withMessage('Title must be at least 7 and at most 20 characters long'),

    body('content')
        .trim()
        .notEmpty()
        .withMessage('Content is required')
        .isLength({ min: 50, max: 500 })
        .withMessage('Content must be at least 50 and at most 500 characters long'),

    body('category')
        .trim()
        .notEmpty()
        .withMessage('Category is required')
]

module.exports = { loginValidation, userValidation, userUpdateValidation, categoryValidation, articleValidation };
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const userModel = require('../models/User');
const categoryModel = require('../models/Category');
const settingModel = require('../models/Setting');
const articleModel = require('../models/News');
const createError = require('../utils/error-message');
const { validationResult } = require('express-validator');
dotenv.config();

const loginPage = (req, res) => { res.render('admin/login', { layout: false, errors: 0 }) }
const adminLogin = async (req, res, next) => {

    const error = validationResult(req);
    if (!error.isEmpty()) {
        return res.render('admin/login', { layout: false, errors: error.array() });
    }

    const { username, password } = req.body;
    try {
        const user = await userModel.findOne({ username });
        if (!user) {
            return next(createError('Invalid credentials', 401));      }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return next(createError('Invalid credentials', 401));
        }
        const jwtData = { id: user._id, fullname: user.fullname, username: user.username, role: user.role };
        const token = jwt.sign(jwtData, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.cookie('token', token, { httpOnly: true, sameSite: 'strict', secure: false, maxAge: 60 * 60 * 1000 });
        return res.redirect('/admin/dashboard');
    } catch (err) {
        return next(createError('Internal Server Error', 500));
    }
}

const logout = (req, res) => {
    res.clearCookie('token');
    res.redirect('/admin/');
}

const dashboard = async (req, res, next) => {
    try {
        let articleCount;
        if (req.role === 'author') {
            articleCount = await articleModel.countDocuments({ author: req.id });          
        } else {
            articleCount = await articleModel.countDocuments();
        }
        const categoryCount = await categoryModel.countDocuments();
        const userCount = await userModel.countDocuments();
        res.render('admin/dashboard', {userCount, articleCount, categoryCount, role: req.role, fullname: req.fullname});
    } catch (err) {
        next(createError('Internal Server Error', 500));
    }
}

const settings = async (req, res, next) => {
    const setting = await settingModel.findOne();
    try {
        if (!setting) {
            next(createError('Settings not found', 404));
        }
        res.render('admin/settings', { setting, role: req.role });
    } catch (err) {
        next(createError('Internal Server Error', 500));
    }
}

const saveSettings = async (req, res, next) => { 
    const { website_title, footer_description } = req.body;
    const website_logo = req.file ? req.file.filename : null;
    try {
        const setting = await settingModel.findOneAndUpdate({}, {website_title, website_logo, footer_description}, {new: true, upsert: true});
        if (!setting) {
            next(createError('Settings not found', 404));
        }
        res.status(200).redirect('/admin/settings');
    } catch (err) {
        next(createError('Internal Server Error', 500));
    }
}


const allUser = async (req, res, next) => {
    try {
        const users = await userModel.find();
        if (!users) {
            next(createError('Users not found', 404));
        }
        res.render('admin/users/index', { users, role: req.role});
    } catch (err) {
        next(createError('Internal Server Error', 500));
    }
}

const addUserPage = (req, res) => { res.render('admin/users/create', {role: req.role, errors: 0}) }

const addUser = async (req, res, next) => {

    const error = validationResult(req);
    if (!error.isEmpty()) {
        return res.render('admin/users/create', { role: req.role, errors: error.array() });
    } 

    try {
        const { fullname, username, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new userModel({ fullname, username, password: hashedPassword, role });
        await user.save();
        res.status(201).redirect('/admin/users');
    } catch (err) {
        console.log('Add user error:', err);
        next(createError('Internal Server Error', 500));
    }
}

const updateUserPage = async (req, res, next) => {
    try {
        const id = req.params.id;
        const user = await userModel.findById(id);
        if (!user) {
            next(createError('User not found', 404));
        }
        res.render('admin/users/update', { user, role: req.role, errors: 0 });
    } catch (err) {
        next(createError('Internal Server Error', 500));
    }
}

const updateUser = async (req, res, next) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
        return res.render('admin/users/upate', { user: req.body, role: req.role, errors: error.array() });
    } 
    const id = req.params.id;
    const { fullname, password, role } = req.body;
    try {
        const user = await userModel.findById(id);
        if (!user) {
            next(createError('User not found', 404));
        }

        user.fullname = fullname || user.fullname;
        if (password) {
            user.password = await bcrypt.hash(password, 10);
        }
        user.role = role || user.role;

        await user.save();
        res.status(200).redirect('/admin/users');
    } catch (err) {
        next(createError('Internal Server Error', 500));
    }
}

const deleteUser = async (req, res, next) => {
    const id = req.params.id;
    try {
        const user = await userModel.findById(id);
        if (!user) {
            next(createError('User not found', 404));
        }

        const article = await articleModel.findOne({ author: id });
        if (article) {
            return res.status(400).json({ success: false, message: 'User has articles' });
        }

        await user.deleteOne();
        res.status(200).json({ success: true });
    } catch (err) {
        console.log('Delete user error:', err);
        next(createError('Internal Server Error', 500));
    }
}

module.exports = {
    loginPage,
    adminLogin,
    logout,
    allUser,
    addUserPage,
    addUser,
    updateUserPage,
    updateUser,
    deleteUser,
    dashboard,
    settings,
    saveSettings
}

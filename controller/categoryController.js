const categoryModel = require('../models/Category');
const articleModel = require('../models/News');
const createError = require('../utils/error-message');
const { validationResult } = require('express-validator');

const allCategory = async(req, res, next) => {
    try {
        const categories = await categoryModel.find();
        res.render('admin/categories/index', {
            categories,
            role: req.role
        });
    } catch (error) {
        next(createError('Server error', 500));
    }
}

const addCategoryPage = async(req, res) => { res.render('admin/categories/create'), {role: req.role, errors: 0} }

const addCategory = async(req, res) => {
    const error = validationResult(req);
        if (!error.isEmpty()) {
            return res.render('admin/categories/create', { role: req.role, errors: error.array() });
        } 
    try {
        await categoryModel.create(req.body);
        res.redirect('/admin/category');
    } catch (error) {
        console.log(error);
        res.status(400).send({message: 'Error adding category'});
    }
}

const updateCategoryPage = async(req, res, next) => {
    try {
        const id = req.params.id;
        const category = await categoryModel.findByIdAndUpdate(id);
        if (!category) {
            return next(createError('Category not found', 404));
        }
        res.render('admin/categories/update', {category, role: req.role, errors: 0});
    } catch (error) {
        next(createError('Server error', 500));
    }
}

const updateCategory = async(req, res) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
        const id = req.params.id;
        const category = await categoryModel.findById(id);
        return res.render('admin/categories/update', { category, role: req.role, errors: error.array() });
    } 
    try {
        const id = req.params.id;
        const category = await categoryModel.findById(id);
        if (!category) {
            return next(createError('Category not found', 404));
        }
        category.name = req.body.name || category.name;
        category.description = req.body.description || category.description;
        await category.save();
        res.redirect('/admin/category');
    } catch (error) {
        console.log(error);
        next(createError('Error updating category', 400));
    }
}

const deleteCategory = async(req, res) => {
    try {
        const id = req.params.id;
        const category = await categoryModel.findById(id);
        if (!category) {
            return next(createError('Category not found', 404));
        }

        const article = await articleModel.findOne({ category: id });
        if (article) {
            return res.status(400).json({ success: false, message: 'Category has articles' });
        }

        await category.deleteOne();
        res.json({status: true});
    } catch (error) {
        console.log(error);
        next(createError('Error deleting category', 400));
    }
}

module.exports = {
    allCategory,
    addCategoryPage,
    addCategory,
    updateCategoryPage,
    updateCategory,
    deleteCategory
}
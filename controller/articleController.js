const articleModel = require('../models/News');
const categoryModel = require('../models/Category');
const fs = require('fs');
const path = require('path');
const createError = require('../utils/error-message');
const { validationResult } = require('express-validator');

const allArticle = async (req, res, next) => {
    try {
        let articles;
        if (req.role === 'admin') {
            articles = await articleModel.find().populate('category', 'name').populate('author', 'fullname');
        } else {
            articles = await articleModel.find({ author: req.id }).populate('category', 'name').populate('author', 'fullname');
        }
        res.render('admin/articles/index', { role: req.role, articles })
    } catch (error) {
        // console.log(error);
        // res.status(500).json({ message: 'Internal Server Error' });
        next(error);
    }
}

const addArticlePage = async (req, res, next) => {
    const categories = await categoryModel.find();
    res.render('admin/articles/create', { role: req.role, categories, errors: 0 });
}

const addArticle = async (req, res) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
        const categories = await categoryModel.find();
        return res.render('admin/articles/create', { categories, role: req.role, errors: error.array() });
    } 
    try {
        const { title, content, category } = req.body;
        const article = new articleModel({
            title,
            content,
            category,
            author: req.id,
            image: req.file.filename
        });
        await article.save();
        res.redirect('/admin/article');
    } catch (error) {
        // console.log(error);
        // res.status(500).json({ message: 'Internal Server Error' });
        next(error);
    }
}

const updateArticlePage = async (req, res, next) => {
    try {
        const id = req.params.id;
        const article = await articleModel.findById(id).populate('category', 'name').populate('author', 'fullname');
        if (!article) {
            // return res.status(404).send({ message: 'Article not found' });
            // const error = new Error('Article not found');
            // error.status = 404;
            // return next(error);
            return next(createError('Article not found', 404));
        }

        if (req.role === 'author') {
            if (req.id !== article.author.id ) {
                return res.status(401).send({ message: 'Unauthorized' });
            }
        }

        const categories = await categoryModel.find();
        res.render('admin/articles/update', { role: req.role, article, categories, errors: 0 });
    } catch (error) {
        // console.log(error);
        // res.status(500).json({ message: 'Internal Server Error' });
        next(error);
    }
}

const updateArticle = async (req, res, next) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
        const categories = await categoryModel.find();
        return res.render('admin/articles/update', { categories, article: req.body, role: req.role, errors: error.array() });
    } 
    try {
        const id = req.params.id;
        const { title, content, category } = req.body;
        const article = await articleModel.findById(id);
        if (!article) {
            // return res.status(404).send({ message: 'Article not found' });
            return next(createError('Article not found', 404));
        }

         if (req.role === 'author') {
            if (req.id !== article.author.id ) {
                // return res.status(401).send({ message: 'Unauthorized' });
                next(createError('Unauthorized', 401));
            }
        }

        article.title = title || article.title;
        article.content = content || article.content;
        article.category = category || article.category;
        if (req.file) {
            const imagePath = path.join(__dirname, '../public/images', article.image);
            fs.unlink(imagePath, (err) => {
                if (err) {
                    console.log(err);
                }
            });
            article.image = req.file.filename;
        }
        await article.save();
        res.redirect('/admin/article');
    } catch (error) {
        // console.log(error);
        // res.status(500).json({ message: 'Internal Server Error' });
        next(error);
    }
}

const deleteArticle = async (req, res, next) => {
    try {
        const id = req.params.id;
        const article = await articleModel.findByIdAndDelete(id);
        if (!article) {
            return res.status(404).send({ message: 'Article not found' });
        }

         if (req.role === 'author') {
            if (req.id !== article.author.id ) {
                // return res.status(401).send({ message: 'Unauthorized' });
                next(createError('Unauthorized', 401));
            }
        }

        if (article.image) {
            const imagePath = path.join(__dirname, '../public/images', article.image);
            fs.unlink(imagePath, (err) => {
                if (err) {
                    console.log(err);
                }
            });
        }
        res.json({ status: true });
    } catch (error) {
        // console.log(error);
        // res.status(500).json({ message: 'Internal Server Error' });
        next(error);
    }
}


module.exports = {
    allArticle,
    addArticlePage,
    addArticle,
    updateArticlePage,
    updateArticle,
    deleteArticle
}

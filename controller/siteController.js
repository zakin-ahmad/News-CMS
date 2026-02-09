const mongoose = require('mongoose');
const categoryModel = require('../models/Category');
const newsModel = require('../models/News');
const settingModel = require('../models/Setting');
const commentModel = require('../models/Comment');
const userModel = require('../models/User');
const paginate = require('../utils/paginate');
const createError = require('../utils/error-message');


const index = async (req, res, next) => {
  try {
    // const news = await newsModel
    //   .find()
    //   .populate('category', { name: 1, slug: 1 })
    //   .populate('author', 'fullname')
    //   .sort({ createdAt: -1 });

    const paginatedNews = await paginate(newsModel, {}, req.query,
      {
        populate: [{ path: 'category', select: 'name slug' },
        { path: 'author', select: 'fullname' }],
        sort: 'createdAt: -1'
      });

    // res.json(paginatedNews)
    res.render('index', { paginatedNews, query: req.query });
  } catch (error) {
    return next(createError(error.message, 500));
  }
};

const articleByCategories = async (req, res, next) => {
  try {
    const category = await categoryModel.findOne({ slug: req.params.name });
    if (!category) {
      // const error = new Error("Category not found");
      // error.status = 404;
      // return next(error);
      return next(createError('Category not found', 404));
    }
    // const news = await newsModel
    //   .find({ category: category._id })
    //   .populate('category', { name: 1, slug: 1 })
    //   .populate('author', 'fullname')
    //   .sort({ createdAt: -1 });

    const paginatedNews = await paginate(newsModel, { category: category._id }, req.query,
      {
        populate: [{ path: 'category', select: 'name slug' },
        { path: 'author', select: 'fullname' }
        ],
        sort: 'createdAt: -1'
      });

    // const categoryInUse = await newsModel.distinct('category');
    // const categories = await categoryModel.find({ _id: { $in: categoryInUse } });
    // res.json(news)
    res.render('category', { paginatedNews, category, query: req.query });
  } catch (error) {
    return next(createError(error.message, 500));
  }
}

const singleArticle = async (req, res, next) => {
  try {
    const singleNews = await newsModel
      .findById(req.params.id)
      .populate('category', { name: 1, slug: 1 })
      .populate('author', 'fullname')
      .sort({ createdAt: -1 });
    // console.log(singleNews)
    // const latestNews = await newsModel
    //   .find()
    //   .populate('category', { name: 1, slug: 1 })
    //   .populate('author', 'fullname')
    //   .sort({ createdAt: -1 })
    //   .limit(5);

    if (!singleNews) {
      return next(createError('News not found', 404));
    }
    const comments = await commentModel.find({ article: req.params.id, status: 'approved' }).sort({ createdAt: -1 });
// res.json({singleNews, comments})
    res.render('single', { singleNews, comments });
  } catch (error) {
    return next(createError(error.message, 500));
  }
}

const search = async (req, res, next) => {
  const searchQuery = req.query.search;
  try {
    // const news = await newsModel
    //   .find(
    //     {
    //       $or: [
    //         { title: { $regex: searchQuery, $options: 'i' } },
    //         { content: { $regex: searchQuery, $options: 'i' } },
    //       ],
    //     }
    //   )
    //   .populate('category', { name: 1, slug: 1 })
    //   .populate('author', 'fullname')
    //   .sort({ createdAt: -1 });

    const paginatedNews = await paginate(newsModel,
      {
        $or: [
          { title: { $regex: searchQuery, $options: 'i' } },
          { content: { $regex: searchQuery, $options: 'i' } },
        ],
      }, req.query,
      {
        populate: [{ path: 'category', select: 'name slug' },
        { path: 'author', select: 'fullname' }
        ],
        sort: 'createdAt: -1'
      });

    // const categoryInUse = await newsModel.distinct('category');
    // const categories = await categoryModel.find({ _id: { $in: categoryInUse } });
    // res.json(categories)
    res.render('search', { paginatedNews, searchQuery, query: req.query });
  } catch (error) {
    return next(createError(error.message, 500));
  }
}

const author = async (req, res, next) => {
  try {

    const author = await userModel.findOne({ _id: req.params.name });
    if (!author) {
      return next(createError('Author not found', 404));
    }

    // const news = await newsModel
    //   .find(req.params.id)
    //   .populate('category', { name: 1, slug: 1 })
    //   .populate('author', 'fullname')
    //   .sort({ createdAt: -1 });

    const paginatedNews = await paginate(newsModel, { author: req.params.name }, req.query,
      {
        populate: [{ path: 'category', select: 'name slug' },
        { path: 'author', select: 'fullname' }
        ],
        sort: 'createdAt: -1'
      });

    // const categoryInUse = await newsModel.distinct('category');
    // const categories = await categoryModel.find({ _id: { $in: categoryInUse } });
    // res.json(author)
    res.render('author', { paginatedNews, author, query: req.query });
  } catch (error) {
    return next(createError(error.message, 500));
  }
}

const addComment = async (req, res, next) => { 
  try {
    const { name, email, content } = req.body;
    const comment = new commentModel({article: req.params.id, name, email, content});
    await comment.save();
    // res.status(200).json({ comment , message: 'Comment saved successfully' });
    res.redirect(`/single/${req.params.id}`);
  } catch (error) {
    return next(createError(error.message, 500));
  }
}

module.exports = {
  index,
  articleByCategories,
  singleArticle,
  search,
  author,
  addComment
}
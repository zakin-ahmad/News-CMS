const newsModel = require('../models/News');
const categoryModel = require('../models/Category');
const settingModel = require('../models/Setting');
const createError = require('../utils/error-message');
const nodeCache = require('node-cache');

const cache = new nodeCache();

const loadData = async (req, res, next) => {
  try {
    var latestNews = cache.get('latestNewsCache')
    var setting = cache.get('settingCache')
    var categories = cache.get('categoriesCache')
    if (!latestNews && !setting && !categories) {
      latestNews = await newsModel
        .find()
        .populate('category', { name: 1, slug: 1 })
        .populate('author', 'fullname')
        .sort({ createdAt: -1 })
        .limit(5).lean();

      setting = await settingModel.findOne().lean();
      const categoryInUse = await newsModel.distinct('category');
      categories = await categoryModel.find({ _id: { $in: categoryInUse } }).lean();

      cache.set('latestNewsCache', latestNews, 3600)
      cache.set('settingCache', setting, 3600)
      cache.set('categoriesCache', categories, 3600)
    }

    res.locals.latestNews = latestNews;
    res.locals.setting = setting;
    res.locals.categories = categories;
    next();
  } catch (error) {
    console.log(error);
    next(createError('Internal Server Error', 500));
  }
}

module.exports = loadData
const express = require('express');
const router = express.Router();

const siteController = require('../controller/siteController');
const loadData = require('../middleware/loadData');

router.use(loadData);

router.get('/', siteController.index);
router.get('/category/:name', siteController.articleByCategories);
router.get('/single/:id', siteController.singleArticle);
router.get('/search', siteController.search);
router.get('/author/:name', siteController.author);
router.post('/single/:id/comment', siteController.addComment);


// If no API/route matches → send 404 to error handler
router.use((req, res, next) => {
  const error = new Error("Route not found");
  error.status = 404;
  next(error);
});

// Error handling Middleware
router.use((err, req, res, next) => {
    console.error(err.stack);
    const status = err.status || 500;
    res.status(status).render('../views/error', { status, message: err.message || 'Something went wrong' });
});


module.exports = router;
const express = require('express');
const router = express.Router();
const imageUpload = require('../middleware/multer');

const userController = require('../controller/userController');
const categoryController = require('../controller/categoryController');
const articleController = require('../controller/articleController');
const commentController = require('../controller/commentController');
const isLogin = require('../middleware/isLogin');
const isAdmin = require('../middleware/isAdmin');
const isValid = require('../middleware/validation');

// Login Routes
router.get('/', userController.loginPage);
router.post('/index', isValid.loginValidation, userController.adminLogin);
router.get('/logout', userController.logout);
router.get('/dashboard', isLogin, userController.dashboard);
router.get('/settings', isLogin, isAdmin, userController.settings);
router.post('/settings', isLogin, isAdmin, imageUpload.single('website_logo'), userController.saveSettings);


// User CRUD Routes
router.get('/users', isLogin, isAdmin, userController.allUser);
router.get('/add-user', isLogin, isAdmin, userController.addUserPage);
router.post('/add-user', isLogin, isAdmin, isValid.userValidation, userController.addUser);
router.get('/update-user/:id', isLogin, isAdmin, userController.updateUserPage);
router.post('/update-user/:id', isLogin, isAdmin, isValid.userUpdateValidation, userController.updateUser);
router.delete('/delete-user/:id', isLogin, isAdmin, userController.deleteUser);



// Category CRUD Routes
router.get('/category', isLogin, isAdmin, categoryController.allCategory);
router.get('/add-category', isLogin, isAdmin, categoryController.addCategoryPage);
router.post('/add-category', isLogin, isAdmin, isValid.categoryValidation, categoryController.addCategory);
router.get('/update-category/:id', isLogin, isAdmin, categoryController.updateCategoryPage);
router.post('/update-category/:id', isLogin, isAdmin, isValid.categoryValidation, categoryController.updateCategory);
router.delete('/delete-category/:id', isLogin, isAdmin, categoryController.deleteCategory);



// Article CRUD Routes
router.get('/article', isLogin, articleController.allArticle);
router.get('/add-article', isLogin, articleController.addArticlePage);
router.post('/add-article', isLogin, imageUpload.single('image'), isValid.articleValidation, articleController.addArticle);
router.get('/update-article/:id', isLogin, articleController.updateArticlePage);
router.post('/update-article/:id', isLogin, imageUpload.single('image'), isValid.articleValidation, articleController.updateArticle);
router.delete('/delete-article/:id', isLogin, articleController.deleteArticle);

// Comment Routes
router.get('/comments', isLogin, commentController.allComments);
router.delete('/delete-comment/:id', isLogin, commentController.deleteComment);
router.put('/update-comment-status/:id', isLogin, commentController.updateCommentStatus);

// 404 Middleware
router.use(isLogin, (req, res, next) => {
    res.status(404).render('admin/404', { role: req.role, message: 'Page not found' });
});

// 500 Middleware
router.use(isLogin, (err, req, res, next) => {
    console.error(err.stack);
    const status = err.status || 500;
    let view;
    switch (status) {
        case 401:
            view = 'admin/401';
            break;
        case 404:
            view = 'admin/404';
            break;
        case 500:
            view = 'admin/500';
            break;
        default:
            view = 'admin/500';
    }
    res.status(status).render(view, { role: req.role, message: err.message || 'Something went wrong' });
});

module.exports = router;
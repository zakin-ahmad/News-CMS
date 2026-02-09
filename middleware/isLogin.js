const jwt = require('jsonwebtoken');

const isLogin = async (req, res, next) => {
    const token = req.cookies.token;
    if (!token) return res.redirect('/admin/');
    try {
        const tokenData = jwt.verify(token, process.env.JWT_SECRET);

        req.user = tokenData;
        req.id = tokenData.id;
        req.role = tokenData.role;
        req.fullname = tokenData.fullname;
        req.username = tokenData.username;

        res.locals.id = req.id;
        res.locals.role = req.role;
        res.locals.fullname = req.fullname;
        res.locals.username = req.username;

        next();
    } catch (err) {
        console.log(err);
        res.status(401).send('Unauthorized');
        // return next(createError('Unauthorized', 401));
    }
};

module.exports = isLogin;
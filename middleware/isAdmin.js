
const isAdmin = (req, res, next) => {
    if (req.role === 'admin') {
        return next();
    }
    res.redirect('/admin/dashboard');
}

module.exports = isAdmin
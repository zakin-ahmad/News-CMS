const express = require('express');
const app = express();
const mongoose = require('mongoose');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const cookieParser = require('cookie-parser');
const flash = require('connect-flash');
const minifyHTML = require('express-minify-html-terser');
const dotenv = require('dotenv');
dotenv.config();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(minifyHTML({
    override:      true,
    exception_url: false,
    htmlMinifier: {
        removeComments:            true,
        collapseWhitespace:        true,
        collapseBooleanAttributes: true,
        removeAttributeQuotes:     true,
        removeEmptyAttributes:     true,
        minifyJS:                  true
    }
}));

app.use(expressLayouts)
app.set('layout', 'layout')

// Database
mongoose.connect(process.env.MONGODB_URL).then(() => {
    console.log('Database connected');
}).catch((err) => {
    console.log(err);
});


// Routes
app.use('/admin',(req, res, next)=>{
    res.locals.layout = 'admin/layout';
    next();
});
app.use('/admin', require('./routes/admin'));

app.use('/', require('./routes/frontend'));


// Server
app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
const commentModel = require('../models/Comment');
const newsModel = require('../models/News');

const allComments = async (req, res) => {
    try {
        let comments;
        if (req.role === 'admin') {
            comments = await commentModel.find().populate('article', 'title').sort({ createdAt: -1 });
        } else {
            const news = await newsModel.find({ author: req.id });
            const newsIds = news.map(news => news._id);
            comments = await commentModel.find({ article: { $in: newsIds } }).populate('article', 'title').sort({ createdAt: -1 });
        }
        res.render('admin/comments/index', { role: req.role, comments });
    } catch (error) {
        
    }
}

const updateCommentStatus = async (req, res) => { 
    try {
        const id = req.params.id;
        const status = req.body.status;
        const comment = await commentModel.findByIdAndUpdate(id, { status }, { new: true });
        if (!comment) {
            return res.status(404).send({ message: 'Comment not found' });
        }
        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
 }

const deleteComment = async (req, res, next) => {
    const id = req.params.id;
    try {
        const comment = await commentModel.findById(id);
        if (!comment) {
            // next(createError('Comment not found', 404));
            return res.status(404).send({ message: 'Comment not found' });
        }
        await comment.deleteOne();
        res.status(200).json({ success: true });
    } catch (err) {
        console.log('Delete user error:', err);
        // next(createError('Internal Server Error', 500));
        return res.status(500).send({ message: 'Internal Server Error' });
    }
}

module.exports = {
    allComments,
    updateCommentStatus,
    deleteComment
}
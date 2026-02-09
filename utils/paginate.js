

const paginate = async ( model, query={}, reqQuery={}, options={} )=>{
    const {page = 1, limit = 2, sort = "-createdAt"} = reqQuery;
    const paginationOptions = {
        page: parseInt(page),
        limit: parseInt(limit),
        sort,
        ...options
    }
    try {
        const result = await model.paginate(query, paginationOptions);
        return {
            data: result.docs,
            lastPage: result.lastPage,
            currentPage: result.page,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            prevPage: result.prevPage,
            nextPage: result.nextPage,
            limit: result.limit,
            counter: result.counter,
            totalPage: result.totalPages,
            totalDocs: result.totalDocs
        }
    } catch (error) {
        console.log("Pagination Error: ", error.message);
    }
}

module.exports = paginate
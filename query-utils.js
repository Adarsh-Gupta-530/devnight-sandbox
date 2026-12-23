/**
 * Reusable utility for pagination, filtering, searching, and sorting.
 */

/**
 * Validates and parses pagination parameters.
 * @param {Object} query - Query parameters object
 * @param {Object} [options] - Options (defaultLimit, maxLimit)
 * @returns {Object} { page, limit, offset }
 */
function paginate(query = {}, options = {}) {
    const defaultLimit = options.defaultLimit || 10;
    const maxLimit = options.maxLimit || 100;

    let page = parseInt(query.page, 10);
    if (isNaN(page) || page < 1) {
        page = 1;
    }

    let limit = parseInt(query.limit, 10);
    if (isNaN(limit) || limit < 1) {
        limit = defaultLimit;
    } else if (limit > maxLimit) {
        limit = maxLimit;
    }

    const offset = (page - 1) * limit;

    return { page, limit, offset };
}

/**
 * Filters data array based on filter criteria.
 * @param {Array} data - Array of objects to filter
 * @param {Object} filters - Key-value pairs for exact or condition matching
 * @returns {Array} Filtered array
 */
function filter(data, filters = {}) {
    if (!Array.isArray(data)) return [];
    return data.filter(item => {
        for (const [key, value] of Object.entries(filters)) {
            if (value === undefined || value === null || value === "") continue;
            if (item[key] !== value) {
                return false;
            }
        }
        return true;
    });
}

/**
 * Searches data array across specified fields.
 * @param {Array} data - Array of objects to search
 * @param {string} searchTerm - Search query string
 * @param {Array<string>} fields - Fields to search within
 * @returns {Array} Matching array
 */
function search(data, searchTerm, fields = []) {
    if (!Array.isArray(data) || !searchTerm || typeof searchTerm !== "string" || fields.length === 0) {
        return data;
    }
    const term = searchTerm.toLowerCase().trim();
    if (!term) return data;

    return data.filter(item => {
        return fields.some(field => {
            const val = item[field];
            if (val === undefined || val === null) return false;
            return String(val).toLowerCase().includes(term);
        });
    });
}

/**
 * Sorts data array by specified field and order.
 * @param {Array} data - Array of objects to sort
 * @param {string} sortBy - Field name to sort by
 * @param {string} [sortOrder='asc'] - 'asc' or 'desc'
 * @param {Array<string>} [allowedFields=[]] - Optional list of allowed sort fields for validation
 * @returns {Array} Sorted array
 */
function sort(data, sortBy, sortOrder = "asc", allowedFields = []) {
    if (!Array.isArray(data) || !sortBy) return data;

    if (allowedFields.length > 0 && !allowedFields.includes(sortBy)) {
        throw new Error(`Invalid sort field: '${sortBy}'. Allowed fields: ${allowedFields.join(", ")}`);
    }

    const order = sortOrder && sortOrder.toLowerCase() === "desc" ? -1 : 1;

    return [...data].sort((a, b) => {
        let valA = a[sortBy];
        let valB = b[sortBy];

        if (valA === valB) return 0;
        if (valA === undefined || valA === null) return 1;
        if (valB === undefined || valB === null) return -1;

        if (typeof valA === "string" && typeof valB === "string") {
            return valA.localeCompare(valB) * order;
        }

        return (valA < valB ? -1 : 1) * order;
    });
}

/**
 * Generates standardized pagination metadata response structure.
 * @param {number} totalItems - Total count of items matching criteria
 * @param {number} page - Current page number
 * @param {number} limit - Items per page limit
 * @returns {Object} Metadata object
 */
function getPaginationMetadata(totalItems, page, limit) {
    const totalPages = Math.ceil(totalItems / limit) || 1;
    return {
        totalItems,
        itemCount: Math.min(limit, Math.max(0, totalItems - (page - 1) * limit)),
        itemsPerPage: limit,
        currentPage: page,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
    };
}

/**
 * Comprehensive utility pipeline combining search, filter, sort, paginate, and metadata generation.
 * @param {Array} data - Full dataset
 * @param {Object} query - Request query parameters (page, limit, search, sortBy, sortOrder, plus filters)
 * @param {Object} options - Configuration options (searchFields, allowedSortFields, defaultLimit, maxLimit)
 * @returns {Object} { data: paginatedData, meta: metadata }
 */
function processQuery(data, query = {}, options = {}) {
    let result = [...data];

    // 1. Filtering (exclude control keys: page, limit, search, sortBy, sortOrder)
    const controlKeys = ["page", "limit", "search", "sortBy", "sortOrder"];
    const filters = {};
    for (const [k, v] of Object.entries(query)) {
        if (!controlKeys.includes(k)) {
            filters[k] = v;
        }
    }
    result = filter(result, filters);

    // 2. Searching
    if (query.search && options.searchFields) {
        result = search(result, query.search, options.searchFields);
    }

    // 3. Sorting
    if (query.sortBy) {
        result = sort(result, query.sortBy, query.sortOrder, options.allowedSortFields || []);
    }

    const totalItems = result.length;

    // 4. Pagination
    const { page, limit, offset } = paginate(query, {
        defaultLimit: options.defaultLimit,
        maxLimit: options.maxLimit
    });

    const paginatedData = result.slice(offset, offset + limit);
    const meta = getPaginationMetadata(totalItems, page, limit);

    return {
        data: paginatedData,
        meta
    };
}

module.exports = {
    paginate,
    filter,
    search,
    sort,
    getPaginationMetadata,
    processQuery
};

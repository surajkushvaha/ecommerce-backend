export const API_CONSTANTS = {
    AUTH : {
        LOGIN: '/login',
        VERIFY_TOKEN: '/verify-token',
        CREATE_USER: '/create-user',
        CHECK_AVAILABILITY: '/check-availability',
        RESET_PASSWORD: '/reset-password',
        FORGOT_PASSWORD: '/forgot-password',
        LOGOUT: '/logout',
    },
    PRODUCT : {
        CREATE_PRODUCT: '/create-product',
        GET_ALL_PRODUCTS: '/get-all-products',
        GET_PRODUCT_BY_ID: '/get-product-by-id',
        UPDATE_PRODUCT: '/update-product',
        DELETE_PRODUCT: '/delete-product',
        SEARCH_PRODUCT: '/search-product',
        GET_PRODUCTS_BY_CATEGORY: '/get-products-by-category',
    },
    CATEGORY : {
        CREATE_CATEGORY: '/create-category',
        GET_ALL_CATEGORIES: '/get-all-categories',
        GET_CATEGORY_BY_ID: '/get-category-by-id',
        UPDATE_CATEGORY: '/update-category',
        DELETE_CATEGORY: '/delete-category',
    }
}
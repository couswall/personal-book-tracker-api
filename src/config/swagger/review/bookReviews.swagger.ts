import {
    apiBookIdParameter,
    errorResponses,
    paginationParameters,
    successResponse,
} from '@config/swagger/review/review.helpers.swagger';
import {
    DEFAULT_REVIEW_SORT,
    REVIEW_RATING,
    REVIEW_SORTS,
} from '@domain/constants/review.constants';

const tags = ['Review'];
const security = [{bearerAuth: []}];

const readErrors = {
    400: errorResponses[400],
    401: errorResponses[401],
};

const ratingFilterParameter = {
    name: 'rating',
    in: 'query',
    schema: {type: 'integer', minimum: REVIEW_RATING.MIN, maximum: REVIEW_RATING.MAX},
    description:
        'Only one star level, rounded down: 4 returns ratings 4 and 4.5. Omit for all reviews',
};

const sortParameter = {
    name: 'sort',
    in: 'query',
    schema: {type: 'string', enum: [...REVIEW_SORTS], default: DEFAULT_REVIEW_SORT},
    description:
        'newest: createdAt desc. oldest: createdAt asc. most_liked: likeCount desc, then newest. Ties end on id',
};

export const bookReviewsPaths = {
    '/api/review/book/{apiBookId}': {
        get: {
            tags,
            summary: 'List the reviews of a book, with an optional star filter and sort',
            security,
            parameters: [
                apiBookIdParameter,
                ...paginationParameters,
                ratingFilterParameter,
                sortParameter,
            ],
            responses: {
                200: successResponse(
                    'A page of reviews (empty when the book has none). With a filter, total is the filtered total',
                    'Reviews fetched successfully',
                    'reviews',
                    'ReviewPage'
                ),
                ...readErrors,
            },
        },
    },
    '/api/review/book/{apiBookId}/mine': {
        get: {
            tags,
            summary: "Get the logged-in user's review of a book",
            security,
            parameters: [apiBookIdParameter],
            responses: {
                200: successResponse(
                    'Your review, or null when you have not reviewed this book',
                    'Review fetched successfully',
                    'review',
                    'ReviewListItem',
                    true
                ),
                ...readErrors,
            },
        },
    },
    '/api/review/book/{apiBookId}/summary': {
        get: {
            tags,
            summary: 'Get the rating breakdown of a book (count per star level)',
            security,
            parameters: [apiBookIdParameter],
            responses: {
                200: successResponse(
                    'Counts for all reviews of the book, 5★ to 1★. Zeros when the book has none',
                    'Review summary fetched successfully',
                    'summary',
                    'ReviewSummary'
                ),
                ...readErrors,
            },
        },
    },
};

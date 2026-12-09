import {REVIEW_RATING} from '@domain/constants/review.constants';

const timestamps = {
    createdAt: {type: 'string', format: 'date-time'},
    updatedAt: {type: 'string', format: 'date-time'},
};

const rating = {
    type: 'number',
    minimum: REVIEW_RATING.MIN,
    maximum: REVIEW_RATING.MAX,
    multipleOf: REVIEW_RATING.STEP,
    example: 4.5,
};

const author = {$ref: '#/components/schemas/ReviewAuthor'};

const paginated = (itemSchema: string) => ({
    type: 'object',
    properties: {
        page: {type: 'integer', example: 1},
        limit: {type: 'integer', example: 10},
        total: {type: 'integer', example: 1},
        items: {type: 'array', items: {$ref: `#/components/schemas/${itemSchema}`}},
    },
});

export const reviewSchemas = {
    ReviewAuthor: {
        type: 'object',
        properties: {
            id: {type: 'integer', example: 2},
            username: {type: 'string', example: 'reader'},
        },
    },
    Review: {
        type: 'object',
        properties: {
            id: {type: 'integer', example: 1},
            bookId: {type: 'integer', example: 5},
            userId: {type: 'integer', example: 2},
            rating,
            review: {type: 'string', nullable: true, example: 'Great book'},
            ...timestamps,
        },
    },
    ReviewListItem: {
        type: 'object',
        properties: {
            id: {type: 'integer', example: 1},
            rating,
            review: {type: 'string', nullable: true, example: 'Great book'},
            ...timestamps,
            user: author,
            likeCount: {type: 'integer', example: 3},
            commentCount: {type: 'integer', example: 2},
            likedByMe: {type: 'boolean', example: false},
        },
    },
    ReviewPage: paginated('ReviewListItem'),
    ReviewStarCount: {
        type: 'object',
        properties: {
            stars: {type: 'integer', example: 4},
            count: {type: 'integer', example: 5},
        },
    },
    ReviewSummary: {
        type: 'object',
        properties: {
            total: {type: 'integer', example: 12},
            averageRating: {
                type: 'number',
                example: 4.1,
                description: 'Rounded to 1 decimal; 0 when there are no reviews',
            },
            breakdown: {
                type: 'array',
                description:
                    'Always 5 items, stars 5 to 1, zeros included. Half stars count in the bar below (4.5 → 4)',
                items: {$ref: '#/components/schemas/ReviewStarCount'},
            },
        },
    },
    ReviewLikeStatus: {
        type: 'object',
        properties: {
            likeCount: {type: 'integer', example: 3},
            likedByMe: {type: 'boolean', example: true},
        },
    },
    ReviewComment: {
        type: 'object',
        properties: {
            id: {type: 'integer', example: 1},
            reviewId: {type: 'integer', example: 1},
            userId: {type: 'integer', example: 2},
            content: {type: 'string', example: 'I agree with this review'},
            ...timestamps,
        },
    },
    ReviewCommentListItem: {
        type: 'object',
        properties: {
            id: {type: 'integer', example: 1},
            content: {type: 'string', example: 'I agree with this review'},
            ...timestamps,
            user: author,
        },
    },
    ReviewCommentPage: paginated('ReviewCommentListItem'),
};

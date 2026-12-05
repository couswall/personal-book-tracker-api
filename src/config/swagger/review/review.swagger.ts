import {
    apiBookIdParameter,
    errorResponses,
    paginationParameters,
    reviewIdParameter,
    successResponse,
} from '@config/swagger/review/review.helpers.swagger';
import {REVIEW_RATING, REVIEW_TEXT_MAX_LENGTH} from '@domain/constants/review.constants';

const tags = ['Review'];
const security = [{bearerAuth: []}];

const ratingProperty = {
    type: 'number',
    minimum: REVIEW_RATING.MIN,
    maximum: REVIEW_RATING.MAX,
    multipleOf: REVIEW_RATING.STEP,
    example: 4.5,
    description: `Must be a JSON number in steps of ${REVIEW_RATING.STEP}; "4.5" is rejected`,
};

const reviewTextProperty = {
    type: 'string',
    nullable: true,
    maxLength: REVIEW_TEXT_MAX_LENGTH,
    example: 'Great book',
    description: 'Blank text is saved as null',
};

const likeOperation = (summary: string, description: string, message: string) => ({
    tags,
    summary,
    security,
    parameters: [reviewIdParameter],
    responses: {
        200: successResponse(description, message, 'like', 'ReviewLikeStatus'),
        ...errorResponses,
    },
});

export const reviewPaths = {
    '/api/review': {
        post: {
            tags,
            summary: 'Rate and review a book (one review per user per book)',
            security,
            requestBody: {
                required: true,
                content: {
                    'application/json': {
                        schema: {
                            type: 'object',
                            required: ['apiBookId', 'rating'],
                            properties: {
                                apiBookId: {type: 'string', example: 'OXf3o_EBrxYC'},
                                rating: ratingProperty,
                                review: reviewTextProperty,
                            },
                        },
                    },
                },
            },
            responses: {
                201: successResponse(
                    'Review created; the book rating is recomputed',
                    'Review created successfully',
                    'review',
                    'ReviewListItem'
                ),
                ...errorResponses,
            },
        },
    },
    '/api/review/book/{apiBookId}': {
        get: {
            tags,
            summary: 'List the reviews of a book, newest first',
            security,
            parameters: [apiBookIdParameter, ...paginationParameters],
            responses: {
                200: successResponse(
                    'A page of reviews (empty when the book has none)',
                    'Reviews fetched successfully',
                    'reviews',
                    'ReviewPage'
                ),
                400: errorResponses[400],
                401: errorResponses[401],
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
                400: errorResponses[400],
                401: errorResponses[401],
            },
        },
    },
    '/api/review/{id}': {
        patch: {
            tags,
            summary: 'Update your own review',
            security,
            parameters: [reviewIdParameter],
            requestBody: {
                required: true,
                content: {
                    'application/json': {
                        schema: {
                            type: 'object',
                            description: 'Send at least one field',
                            properties: {
                                rating: ratingProperty,
                                review: reviewTextProperty,
                            },
                        },
                    },
                },
            },
            responses: {
                200: successResponse(
                    'Review updated; the book rating is recomputed',
                    'Review updated successfully',
                    'review',
                    'ReviewListItem'
                ),
                ...errorResponses,
            },
        },
        delete: {
            tags,
            summary: 'Delete your own review with its likes and comments',
            security,
            parameters: [reviewIdParameter],
            responses: {
                200: successResponse(
                    'The deleted review',
                    'Review deleted successfully',
                    'review',
                    'Review'
                ),
                ...errorResponses,
            },
        },
    },
    '/api/review/{id}/like': {
        post: likeOperation(
            'Like a review (liking twice counts once)',
            'Review liked',
            'Review liked successfully'
        ),
        delete: likeOperation(
            'Remove your like from a review (no error if not liked)',
            'Like removed',
            'Review unliked successfully'
        ),
    },
};

import {
    errorResponses,
    paginationParameters,
    reviewIdParameter,
    successResponse,
} from '@config/swagger/review/review.helpers.swagger';
import {REVIEW_COMMENT_MAX_LENGTH} from '@domain/constants/reviewComment.constants';
import {MAX_DB_INT} from '@domain/dtos/shared';

const tags = ['ReviewComment'];
const security = [{bearerAuth: []}];

const commentIdParameter = {
    name: 'commentId',
    in: 'path',
    required: true,
    schema: {type: 'integer', minimum: 1, maximum: MAX_DB_INT},
    example: 1,
};

const contentBody = {
    required: true,
    content: {
        'application/json': {
            schema: {
                type: 'object',
                required: ['content'],
                properties: {
                    content: {
                        type: 'string',
                        minLength: 1,
                        maxLength: REVIEW_COMMENT_MAX_LENGTH,
                        example: 'I agree with this review',
                    },
                },
            },
        },
    },
};

export const reviewCommentPaths = {
    '/api/review/{id}/comments': {
        get: {
            tags,
            summary: 'List the comments of a review, oldest first',
            security,
            parameters: [reviewIdParameter, ...paginationParameters],
            responses: {
                200: successResponse(
                    'A page of comments (empty when the review has no comments)',
                    'Comments fetched successfully',
                    'comments',
                    'ReviewCommentPage'
                ),
                400: errorResponses[400],
                401: errorResponses[401],
                404: errorResponses[404],
            },
        },
        post: {
            tags,
            summary: 'Comment on a review',
            security,
            parameters: [reviewIdParameter],
            requestBody: contentBody,
            responses: {
                201: successResponse(
                    'Comment created',
                    'Comment created successfully',
                    'comment',
                    'ReviewCommentListItem'
                ),
                ...errorResponses,
            },
        },
    },
    '/api/review/{id}/comments/{commentId}': {
        patch: {
            tags,
            summary: 'Edit your own comment',
            security,
            parameters: [reviewIdParameter, commentIdParameter],
            requestBody: contentBody,
            responses: {
                200: successResponse(
                    'Comment updated',
                    'Comment updated successfully',
                    'comment',
                    'ReviewCommentListItem'
                ),
                ...errorResponses,
            },
        },
        delete: {
            tags,
            summary: 'Delete your own comment',
            security,
            parameters: [reviewIdParameter, commentIdParameter],
            responses: {
                200: successResponse(
                    'The deleted comment',
                    'Comment deleted successfully',
                    'comment',
                    'ReviewComment'
                ),
                ...errorResponses,
            },
        },
    },
};

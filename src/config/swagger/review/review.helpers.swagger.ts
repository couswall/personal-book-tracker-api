import {API_BOOK_ID_MAX_LENGTH} from '@domain/constants/book.constants';
import {PAGINATION} from '@domain/constants/pagination.constants';
import {MAX_DB_INT} from '@domain/dtos/shared';

export const reviewIdParameter = {
    name: 'id',
    in: 'path',
    required: true,
    schema: {type: 'integer', minimum: 1, maximum: MAX_DB_INT},
    example: 1,
};

export const apiBookIdParameter = {
    name: 'apiBookId',
    in: 'path',
    required: true,
    schema: {type: 'string', maxLength: API_BOOK_ID_MAX_LENGTH},
    example: 'OXf3o_EBrxYC',
};

export const paginationParameters = [
    {
        name: 'page',
        in: 'query',
        schema: {type: 'integer', minimum: 1, default: PAGINATION.DEFAULT_PAGE},
    },
    {
        name: 'limit',
        in: 'query',
        schema: {
            type: 'integer',
            minimum: 1,
            maximum: PAGINATION.MAX_LIMIT,
            default: PAGINATION.DEFAULT_LIMIT,
        },
    },
];

export const errorResponses = {
    400: {$ref: '#/components/responses/BadRequest'},
    401: {$ref: '#/components/responses/Unauthorized'},
    404: {$ref: '#/components/responses/NotFound'},
};

export const successResponse = (
    description: string,
    message: string,
    dataKey: string,
    schema: string,
    nullable = false
) => ({
    description,
    content: {
        'application/json': {
            schema: {
                type: 'object',
                properties: {
                    success: {type: 'boolean', example: true},
                    message: {type: 'string', example: message},
                    data: {
                        type: 'object',
                        properties: {
                            [dataKey]: nullable
                                ? {
                                      allOf: [{$ref: `#/components/schemas/${schema}`}],
                                      nullable: true,
                                  }
                                : {$ref: `#/components/schemas/${schema}`},
                        },
                    },
                },
            },
        },
    },
});

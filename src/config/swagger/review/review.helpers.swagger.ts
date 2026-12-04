export const reviewIdParameter = {
    name: 'id',
    in: 'path',
    required: true,
    schema: {type: 'integer', minimum: 1, maximum: 2147483647},
    example: 1,
};

export const paginationParameters = [
    {name: 'page', in: 'query', schema: {type: 'integer', minimum: 1, default: 1}},
    {
        name: 'limit',
        in: 'query',
        schema: {type: 'integer', minimum: 1, maximum: 50, default: 10},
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
    schema: string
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
                            [dataKey]: {$ref: `#/components/schemas/${schema}`},
                        },
                    },
                },
            },
        },
    },
});

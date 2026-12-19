import {AVATAR_KEYS} from '@domain/constants/avatar.constants';

const userResponse = (description: string, message: string) => ({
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
                        properties: {user: {$ref: '#/components/schemas/UserResponse'}},
                    },
                },
            },
        },
    },
});

const errorResponse = (description: string, message: string) => ({
    description,
    content: {
        'application/json': {
            schema: {
                type: 'object',
                properties: {
                    success: {type: 'boolean', example: false},
                    error: {
                        type: 'object',
                        properties: {message: {type: 'string', example: message}},
                    },
                },
            },
        },
    },
});

export const userPaths = {
    '/api/user/me': {
        get: {
            tags: ['User'],
            summary: 'Get the authenticated user profile',
            security: [{bearerAuth: []}],
            responses: {
                200: userResponse('Profile', 'Profile fetched successfully'),
                401: {$ref: '#/components/responses/Unauthorized'},
            },
        },
    },
    '/api/user/me/avatar': {
        put: {
            tags: ['User'],
            summary: 'Choose a built-in avatar',
            description:
                'Replaces any uploaded picture (which is deleted from storage). The images live in the frontend; the API only stores the key.',
            security: [{bearerAuth: []}],
            requestBody: {
                required: true,
                content: {
                    'application/json': {
                        schema: {
                            type: 'object',
                            required: ['avatarKey'],
                            properties: {
                                avatarKey: {
                                    type: 'string',
                                    enum: AVATAR_KEYS,
                                    example: 'felix',
                                },
                            },
                        },
                    },
                },
            },
            responses: {
                200: userResponse('Avatar updated', 'Avatar updated successfully'),
                400: {$ref: '#/components/responses/BadRequest'},
                401: {$ref: '#/components/responses/Unauthorized'},
            },
        },
        delete: {
            tags: ['User'],
            summary: 'Remove the profile picture (the frontend shows its default)',
            security: [{bearerAuth: []}],
            responses: {
                200: userResponse('Avatar removed', 'Avatar reset to default'),
                401: {$ref: '#/components/responses/Unauthorized'},
            },
        },
    },
    '/api/user/me/avatar/upload': {
        post: {
            tags: ['User'],
            summary: 'Upload your own profile picture',
            description:
                'Send one JPEG, PNG or WebP image (max 2 MB) in the "avatar" field. The image is cropped to 512×512, converted to WebP and its metadata (including GPS location) is removed. Limited to 10 uploads per 15 minutes per user.',
            security: [{bearerAuth: []}],
            requestBody: {
                required: true,
                content: {
                    'multipart/form-data': {
                        schema: {
                            type: 'object',
                            required: ['avatar'],
                            properties: {avatar: {type: 'string', format: 'binary'}},
                        },
                    },
                },
            },
            responses: {
                200: userResponse('Avatar uploaded', 'Avatar uploaded successfully'),
                400: {$ref: '#/components/responses/BadRequest'},
                401: {$ref: '#/components/responses/Unauthorized'},
                413: errorResponse('File too large', 'avatar must be 2 MB or smaller'),
                429: errorResponse(
                    'Too many uploads',
                    'Too many uploads, please try again later'
                ),
                502: errorResponse(
                    'Image storage failed',
                    'Could not store the image, please try again later'
                ),
            },
        },
    },
};

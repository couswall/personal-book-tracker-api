import {prisma, prismaError} from '@tests/setup';
import {Request, Response} from 'express';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {reviewCommentListItem} from '@tests/fixtures';
import {
    AUTH_USER_ID,
    createCommentControllerSetup,
    REVIEW_ID,
} from '@tests/presentation/review/commentController/setup';

describe('ReviewCommentController create/get tests', () => {
    const {controller, mockRequest, mockResponse} = createCommentControllerSetup();
    const run = (handler: (req: Request, res: Response) => void) =>
        new Promise<void>((resolve) => {
            handler(mockRequest as Request, mockResponse as Response);
            setImmediate(resolve);
        });

    beforeEach(() => {
        jest.clearAllMocks();
        mockResponse.locals = {userId: AUTH_USER_ID};
        mockRequest.params = {id: String(REVIEW_ID)};
        mockRequest.query = {};
        (prisma.review.findUnique as jest.Mock).mockResolvedValue({id: REVIEW_ID});
        mockRequest.body = {};
    });

    describe('createComment()', () => {
        test('should return 201 and the new comment', async () => {
            mockRequest.body = {content: '  I agree with this review  '};
            (prisma.reviewComment.create as jest.Mock).mockResolvedValue(
                reviewCommentListItem
            );

            await run(controller.createComment);

            expect(prisma.reviewComment.create).toHaveBeenCalledWith({
                data: {
                    reviewId: REVIEW_ID,
                    userId: AUTH_USER_ID,
                    content: 'I agree with this review',
                },
                select: expect.any(Object),
            });
            expect(mockResponse.status).toHaveBeenCalledWith(201);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                message: 'Comment created successfully',
                data: {comment: reviewCommentListItem},
            });
        });

        test('should use the review id from the URL, not one sent in the body', async () => {
            mockRequest.body = {reviewId: 999, content: 'Hi'};
            (prisma.reviewComment.create as jest.Mock).mockResolvedValue(
                reviewCommentListItem
            );

            await run(controller.createComment);

            expect(prisma.reviewComment.create).toHaveBeenCalledWith({
                data: expect.objectContaining({reviewId: REVIEW_ID}),
                select: expect.any(Object),
            });
        });

        test('should return 400 when content is missing', async () => {
            await run(controller.createComment);

            expect(prisma.reviewComment.create).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: false,
                error: {message: VALIDATION_MESSAGES.required('content')},
            });
        });

        test('should return 404 when the review does not exist', async () => {
            mockRequest.body = {content: 'Hi'};
            (prisma.reviewComment.create as jest.Mock).mockRejectedValue(
                prismaError('P2003')
            );

            await run(controller.createComment);

            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: false,
                error: {message: ERROR_MESSAGES.REVIEW.NOT_FOUND},
            });
        });

        test('should return 401 when there is no authenticated user', async () => {
            mockResponse.locals = {};

            await run(controller.createComment);

            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(prisma.reviewComment.create).not.toHaveBeenCalled();
        });
    });

    describe('getComments()', () => {
        test('should return 200 and the first page with default pagination', async () => {
            (prisma.reviewComment.findMany as jest.Mock).mockResolvedValue([
                reviewCommentListItem,
            ]);
            (prisma.reviewComment.count as jest.Mock).mockResolvedValue(1);

            await run(controller.getComments);

            expect(prisma.reviewComment.findMany).toHaveBeenCalledWith(
                expect.objectContaining({skip: 0, take: 10})
            );
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                message: 'Comments fetched successfully',
                data: {
                    comments: {
                        page: 1,
                        limit: 10,
                        total: 1,
                        items: [reviewCommentListItem],
                    },
                },
            });
        });

        test('should return 404 when the review or its book is gone', async () => {
            (prisma.review.findUnique as jest.Mock).mockResolvedValue(null);

            await run(controller.getComments);

            expect(prisma.reviewComment.findMany).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: false,
                error: {message: ERROR_MESSAGES.REVIEW.NOT_FOUND},
            });
        });

        test.each(['1.5', '0', '-3', '99999999999'])(
            'should return 400 when the review id is %s',
            async (id) => {
                mockRequest.params = {id};

                await run(controller.getComments);

                expect(prisma.review.findUnique).not.toHaveBeenCalled();
                expect(mockResponse.status).toHaveBeenCalledWith(400);
            }
        );

        test('should return 400 when limit is out of range', async () => {
            mockRequest.query = {limit: '51'};

            await run(controller.getComments);

            expect(prisma.reviewComment.findMany).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: false,
                error: {message: VALIDATION_MESSAGES.intInRange('limit', 1, 50)},
            });
        });

        test('should return 401 when there is no authenticated user', async () => {
            mockResponse.locals = {};

            await run(controller.getComments);

            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(prisma.reviewComment.findMany).not.toHaveBeenCalled();
        });
    });
});

import {prisma, prismaError} from '@tests/setup';
import {Request, Response} from 'express';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {likedStatus, reviewObject, unlikedStatus} from '@tests/fixtures';
import {
    AUTH_USER_ID,
    createReviewControllerSetup,
} from '@tests/presentation/review/controller/setup';

describe('ReviewController like/unlike tests', () => {
    const {controller, mockRequest, mockResponse} = createReviewControllerSetup();
    const run = (handler: (req: Request, res: Response) => void) =>
        new Promise<void>((resolve) => {
            handler(mockRequest as Request, mockResponse as Response);
            setImmediate(resolve);
        });
    const likeKey = {reviewId: reviewObject.id, userId: AUTH_USER_ID};
    const notFoundBody = {
        success: false,
        error: {message: ERROR_MESSAGES.REVIEW.NOT_FOUND},
    };

    beforeEach(() => {
        jest.clearAllMocks();
        mockResponse.locals = {userId: AUTH_USER_ID};
        mockRequest.params = {id: String(reviewObject.id)};
    });

    describe('likeReview()', () => {
        test('should return 200 with the like count and likedByMe true', async () => {
            (prisma.reviewLike.upsert as jest.Mock).mockResolvedValue({});
            (prisma.review.findUnique as jest.Mock).mockResolvedValue({
                _count: {likes: likedStatus.likeCount},
            });

            await run(controller.likeReview);

            expect(prisma.reviewLike.upsert).toHaveBeenCalledWith({
                where: {reviewId_userId: likeKey},
                create: likeKey,
                update: {},
            });
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                message: 'Review liked successfully',
                data: {like: likedStatus},
            });
        });

        test('should return 400 when the id param is not a number', async () => {
            mockRequest.params = {id: 'abc'};

            await run(controller.likeReview);

            expect(prisma.reviewLike.upsert).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: false,
                error: {message: 'id must be a positive whole number'},
            });
        });

        test('should return 404 when the review does not exist', async () => {
            (prisma.reviewLike.upsert as jest.Mock).mockRejectedValue(
                prismaError('P2003')
            );

            await run(controller.likeReview);

            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith(notFoundBody);
        });

        test('should return 401 when there is no authenticated user', async () => {
            mockResponse.locals = {};

            await run(controller.likeReview);

            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(prisma.reviewLike.upsert).not.toHaveBeenCalled();
        });
    });

    describe('unlikeReview()', () => {
        test('should return 200 with the like count and likedByMe false', async () => {
            (prisma.reviewLike.deleteMany as jest.Mock).mockResolvedValue({count: 1});
            (prisma.review.findUnique as jest.Mock).mockResolvedValue({
                _count: {likes: unlikedStatus.likeCount},
            });

            await run(controller.unlikeReview);

            expect(prisma.reviewLike.deleteMany).toHaveBeenCalledWith({
                where: likeKey,
            });
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                message: 'Review unliked successfully',
                data: {like: unlikedStatus},
            });
        });

        test('should return 404 when the review does not exist', async () => {
            (prisma.reviewLike.deleteMany as jest.Mock).mockResolvedValue({count: 0});
            (prisma.review.findUnique as jest.Mock).mockResolvedValue(null);

            await run(controller.unlikeReview);

            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith(notFoundBody);
        });

        test('should return 401 when there is no authenticated user', async () => {
            mockResponse.locals = {};

            await run(controller.unlikeReview);

            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(prisma.reviewLike.deleteMany).not.toHaveBeenCalled();
        });
    });
});

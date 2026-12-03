import {prisma} from '@tests/setup';
import {Request, Response} from 'express';
import {REVIEW_DTO_ERRORS} from '@domain/constants/review.constants';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {reviewEntity, reviewObject} from '@tests/fixtures';
import {
    AUTH_USER_ID,
    createReviewControllerSetup,
    prismaError,
} from '@tests/presentation/review/controller/setup';

describe('ReviewController update/delete tests', () => {
    const {controller, mockRequest, mockResponse} = createReviewControllerSetup();
    // Handlers resolve their promise chain asynchronously, so wait a tick.
    const run = (handler: (req: Request, res: Response) => void) =>
        new Promise<void>((resolve) => {
            handler(mockRequest as Request, mockResponse as Response);
            setImmediate(resolve);
        });
    const ownedReview = {id: reviewObject.id, userId: AUTH_USER_ID};
    const notFoundBody = {
        success: false,
        error: {message: ERROR_MESSAGES.REVIEW.NOT_FOUND},
    };

    beforeEach(() => {
        jest.clearAllMocks();
        mockResponse.locals = {userId: AUTH_USER_ID};
        // URL params are always strings: the DTO turns "1" into 1.
        mockRequest.params = {id: String(reviewObject.id)};
        mockRequest.body = {};
        (prisma.review.aggregate as jest.Mock).mockResolvedValue({
            _avg: {rating: 5},
            _count: {_all: 1},
        });
    });

    describe('updateReview()', () => {
        test('should return 200 after changing the rating', async () => {
            mockRequest.body = {rating: 5};
            (prisma.review.update as jest.Mock).mockResolvedValue({
                ...reviewObject,
                rating: 5,
            });

            await run(controller.updateReview);

            expect(prisma.review.update).toHaveBeenCalledWith({
                where: ownedReview,
                data: {rating: 5, review: undefined},
            });
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                message: 'Review updated successfully',
                data: {review: {...reviewEntity, rating: 5}},
            });
        });

        test('should use the id from the URL, not an id sent in the body', async () => {
            mockRequest.body = {id: 999, rating: 5};
            (prisma.review.update as jest.Mock).mockResolvedValue(reviewObject);

            await run(controller.updateReview);

            expect(prisma.review.update).toHaveBeenCalledWith(
                expect.objectContaining({where: ownedReview})
            );
        });

        test('should return 400 when there is nothing to update', async () => {
            await run(controller.updateReview);

            expect(prisma.review.update).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: false,
                error: {message: REVIEW_DTO_ERRORS.NOTHING_TO_UPDATE},
            });
        });

        test('should return 404 when the review is missing or not the user’s', async () => {
            mockRequest.body = {rating: 5};
            (prisma.review.update as jest.Mock).mockRejectedValue(prismaError('P2025'));

            await run(controller.updateReview);

            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith(notFoundBody);
        });
    });

    describe('deleteReview()', () => {
        test('should return 200 and the deleted review', async () => {
            (prisma.review.delete as jest.Mock).mockResolvedValue(reviewObject);

            await run(controller.deleteReview);

            expect(prisma.review.delete).toHaveBeenCalledWith({where: ownedReview});
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                message: 'Review deleted successfully',
                data: {review: reviewEntity},
            });
        });

        test('should return 400 when the id param is not a number', async () => {
            mockRequest.params = {id: 'abc'};

            await run(controller.deleteReview);

            expect(prisma.review.delete).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: false,
                error: {message: 'id must be a number'},
            });
        });

        test('should return 404 when the review is missing or not the user’s', async () => {
            (prisma.review.delete as jest.Mock).mockRejectedValue(prismaError('P2025'));

            await run(controller.deleteReview);

            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith(notFoundBody);
        });
    });
});

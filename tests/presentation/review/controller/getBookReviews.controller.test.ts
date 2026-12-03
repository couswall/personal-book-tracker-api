import {prisma} from '@tests/setup';
import {Request, Response} from 'express';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';
import {reviewListItem, reviewListRow} from '@tests/fixtures';
import {
    AUTH_USER_ID,
    createReviewControllerSetup,
} from '@tests/presentation/review/controller/setup';

describe('ReviewController.getBookReviews tests', () => {
    const {controller, mockHttpAdapter, mockRequest, mockResponse} =
        createReviewControllerSetup();

    const run = (handler: (req: Request, res: Response) => void) =>
        new Promise<void>((resolve) => {
            handler(mockRequest as Request, mockResponse as Response);
            setImmediate(resolve);
        });

    beforeEach(() => {
        jest.clearAllMocks();
        mockResponse.locals = {userId: AUTH_USER_ID};
        mockRequest.params = {apiBookId: 'abc123'};
        mockRequest.query = {};
        (prisma.review.findMany as jest.Mock).mockResolvedValue([reviewListRow]);
        (prisma.review.count as jest.Mock).mockResolvedValue(1);
    });

    test('should return 200 and the first page with default pagination', async () => {
        await run(controller.getBookReviews);

        expect(prisma.review.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {book: {apiBookId: 'abc123', deletedAt: null}},
                skip: 0,
                take: 10,
            })
        );
        expect(mockHttpAdapter.get).not.toHaveBeenCalled();
        expect(mockResponse.status).toHaveBeenCalledWith(200);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: true,
            message: 'Reviews fetched successfully',
            data: {reviews: {page: 1, limit: 10, total: 1, items: [reviewListItem]}},
        });
    });

    test('should read page and limit from the query string', async () => {
        mockRequest.query = {page: '2', limit: '5'};

        await run(controller.getBookReviews);

        expect(prisma.review.findMany).toHaveBeenCalledWith(
            expect.objectContaining({skip: 5, take: 5})
        );
        expect(mockResponse.status).toHaveBeenCalledWith(200);
    });

    test('should return 400 when the limit is above the maximum', async () => {
        mockRequest.query = {limit: '51'};

        await run(controller.getBookReviews);

        expect(prisma.review.findMany).not.toHaveBeenCalled();
        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {message: VALIDATION_MESSAGES.intInRange('limit', 1, 50)},
        });
    });

    test('should return 401 when there is no authenticated user', async () => {
        mockResponse.locals = {};

        await run(controller.getBookReviews);

        expect(mockResponse.status).toHaveBeenCalledWith(401);
        expect(prisma.review.findMany).not.toHaveBeenCalled();
    });
});

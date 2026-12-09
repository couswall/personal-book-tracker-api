import {prisma} from '@tests/setup';
import {Request, Response} from 'express';
import {REVIEW_SORTS} from '@domain/constants/review.constants';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';
import {reviewListItem, reviewListRow} from '@tests/fixtures';
import {
    AUTH_USER_ID,
    createBookReviewsControllerSetup,
} from '@tests/presentation/review/bookReviewsController/setup';

describe('BookReviewsController.getBookReviews tests', () => {
    const {controller, mockRequest, mockResponse} = createBookReviewsControllerSetup();
    const bookWhere = {book: {apiBookId: 'abc123', deletedAt: null}};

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
        jest.mocked(prisma.review.findMany).mockResolvedValue([reviewListRow]);
        jest.mocked(prisma.review.count).mockResolvedValue(1);
    });

    test('should return 200 and the first page, newest first, with no filter', async () => {
        await run(controller.getBookReviews);

        expect(prisma.review.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: bookWhere,
                orderBy: [{createdAt: 'desc'}, {id: 'desc'}],
                skip: 0,
                take: 10,
            })
        );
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

    test('should read the rating filter and the sort from the query string', async () => {
        mockRequest.query = {rating: '4', sort: 'most_liked'};
        jest.mocked(prisma.review.count).mockResolvedValue(7);

        await run(controller.getBookReviews);

        const filteredWhere = {...bookWhere, rating: {gte: 4, lt: 5}};
        expect(prisma.review.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: filteredWhere,
                orderBy: [{likes: {_count: 'desc'}}, {createdAt: 'desc'}, {id: 'desc'}],
            })
        );
        expect(prisma.review.count).toHaveBeenCalledWith({where: filteredWhere});
        expect(mockResponse.json).toHaveBeenCalledWith(
            expect.objectContaining({
                data: {reviews: expect.objectContaining({total: 7})},
            })
        );
    });

    test.each([
        [{limit: '51'}, VALIDATION_MESSAGES.intInRange('limit', 1, 50)],
        [{rating: '7'}, VALIDATION_MESSAGES.intInRange('rating', 1, 5)],
        [{rating: '4.5'}, VALIDATION_MESSAGES.intInRange('rating', 1, 5)],
        [{sort: 'foo'}, VALIDATION_MESSAGES.oneOf('sort', REVIEW_SORTS)],
    ])('should return 400 for the query %p', async (query, message) => {
        mockRequest.query = query;

        await run(controller.getBookReviews);

        expect(prisma.review.findMany).not.toHaveBeenCalled();
        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {message},
        });
    });

    test('should return 401 when there is no authenticated user', async () => {
        mockResponse.locals = {};

        await run(controller.getBookReviews);

        expect(mockResponse.status).toHaveBeenCalledWith(401);
        expect(prisma.review.findMany).not.toHaveBeenCalled();
    });
});

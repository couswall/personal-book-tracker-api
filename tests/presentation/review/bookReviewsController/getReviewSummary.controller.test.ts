import {prisma} from '@tests/setup';
import {Request, Response} from 'express';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';
import {reviewRatingCountRow} from '@tests/fixtures';
import {createBookReviewsControllerSetup} from '@tests/presentation/review/bookReviewsController/setup';

describe('BookReviewsController.getReviewSummary tests', () => {
    const {controller, mockRequest, mockResponse} = createBookReviewsControllerSetup();

    const run = (handler: (req: Request, res: Response) => void) =>
        new Promise<void>((resolve) => {
            handler(mockRequest as Request, mockResponse as Response);
            setImmediate(resolve);
        });

    beforeEach(() => {
        jest.clearAllMocks();
        mockRequest.params = {apiBookId: 'abc123'};
        mockRequest.query = {};
        jest.mocked(prisma.review.groupBy).mockResolvedValue([
            reviewRatingCountRow(5, 1),
            reviewRatingCountRow(4.5, 1),
            reviewRatingCountRow(4, 1),
        ]);
    });

    test('should return 200 and the rating breakdown of the book', async () => {
        await run(controller.getReviewSummary);

        expect(prisma.review.groupBy).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {book: {apiBookId: 'abc123', deletedAt: null}},
            })
        );
        expect(mockResponse.status).toHaveBeenCalledWith(200);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: true,
            message: 'Review summary fetched successfully',
            data: {
                summary: {
                    total: 3,
                    averageRating: 4.5,
                    breakdown: [
                        {stars: 5, count: 1},
                        {stars: 4, count: 2},
                        {stars: 3, count: 0},
                        {stars: 2, count: 0},
                        {stars: 1, count: 0},
                    ],
                },
            },
        });
    });

    test('should ignore a rating filter in the query string and count all reviews', async () => {
        mockRequest.query = {rating: '4'};

        await run(controller.getReviewSummary);

        expect(prisma.review.groupBy).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {book: {apiBookId: 'abc123', deletedAt: null}},
            })
        );
        expect(mockResponse.status).toHaveBeenCalledWith(200);
    });

    test('should return 400 when apiBookId is too long', async () => {
        mockRequest.params = {apiBookId: 'a'.repeat(16)};

        await run(controller.getReviewSummary);

        expect(prisma.review.groupBy).not.toHaveBeenCalled();
        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {message: VALIDATION_MESSAGES.maxLength('apiBookId', 15)},
        });
    });

    test('should return 500 when the database fails', async () => {
        jest.mocked(prisma.review.groupBy).mockRejectedValue(new Error('DB down'));

        await run(controller.getReviewSummary);

        expect(mockResponse.status).toHaveBeenCalledWith(500);
        expect(mockResponse.json).toHaveBeenCalledWith({
            error: {message: 'Internal server error'},
        });
    });
});

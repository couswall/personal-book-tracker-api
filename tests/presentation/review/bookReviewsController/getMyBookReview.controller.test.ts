import {prisma} from '@tests/setup';
import {Request, Response} from 'express';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';
import {reviewListItem, reviewListRow} from '@tests/fixtures';
import {
    AUTH_USER_ID,
    createReviewControllerSetup,
} from '@tests/presentation/review/controller/setup';

describe('ReviewController.getMyBookReview tests', () => {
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
        (prisma.review.findFirst as jest.Mock).mockResolvedValue(reviewListRow);
    });

    test("should return 200 and the authenticated user's review", async () => {
        await run(controller.getMyBookReview);

        expect(prisma.review.findFirst).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {
                    userId: AUTH_USER_ID,
                    book: {apiBookId: 'abc123', deletedAt: null},
                },
            })
        );
        expect(mockHttpAdapter.get).not.toHaveBeenCalled();
        expect(mockResponse.status).toHaveBeenCalledWith(200);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: true,
            message: 'Review fetched successfully',
            data: {review: reviewListItem},
        });
    });

    test('should return 200 with a null review when the user has not reviewed the book', async () => {
        (prisma.review.findFirst as jest.Mock).mockResolvedValue(null);

        await run(controller.getMyBookReview);

        expect(mockResponse.status).toHaveBeenCalledWith(200);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: true,
            message: 'Review fetched successfully',
            data: {review: null},
        });
    });

    test('should return 400 when apiBookId is too long', async () => {
        mockRequest.params = {apiBookId: 'a'.repeat(16)};

        await run(controller.getMyBookReview);

        expect(prisma.review.findFirst).not.toHaveBeenCalled();
        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {message: VALIDATION_MESSAGES.maxLength('apiBookId', 15)},
        });
    });

    test('should return 401 when there is no authenticated user', async () => {
        mockResponse.locals = {};

        await run(controller.getMyBookReview);

        expect(mockResponse.status).toHaveBeenCalledWith(401);
        expect(prisma.review.findFirst).not.toHaveBeenCalled();
    });

    test('should return 500 when the database fails', async () => {
        (prisma.review.findFirst as jest.Mock).mockRejectedValue(new Error('DB down'));

        await run(controller.getMyBookReview);

        expect(mockResponse.status).toHaveBeenCalledWith(500);
        expect(mockResponse.json).toHaveBeenCalledWith({
            error: {message: 'Internal server error'},
        });
    });
});

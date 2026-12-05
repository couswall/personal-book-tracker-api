import {prisma, prismaError} from '@tests/setup';
import {Request, Response} from 'express';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {bookObj, reviewListItem, reviewListRow} from '@tests/fixtures';
import {
    AUTH_USER_ID,
    createReviewControllerSetup,
} from '@tests/presentation/review/controller/setup';

describe('ReviewController.createReview tests', () => {
    const {controller, mockHttpAdapter, mockRequest, mockResponse} =
        createReviewControllerSetup();
    const run = (handler: (req: Request, res: Response) => void) =>
        new Promise<void>((resolve) => {
            handler(mockRequest as Request, mockResponse as Response);
            setImmediate(resolve);
        });
    const validBody = {apiBookId: bookObj.apiBookId, rating: 4.5, review: 'Great book'};

    beforeEach(() => {
        jest.clearAllMocks();
        mockResponse.locals = {userId: AUTH_USER_ID};
        mockRequest.body = validBody;
        (prisma.book.findFirst as jest.Mock).mockResolvedValue(bookObj);
        (prisma.review.aggregate as jest.Mock).mockResolvedValue({
            _avg: {rating: 4.5},
            _count: {_all: 1},
        });
    });

    test('should return 201 and save the review with the local book id', async () => {
        (prisma.review.create as jest.Mock).mockResolvedValue(reviewListRow);

        await run(controller.createReview);

        expect(prisma.book.findFirst).toHaveBeenCalledWith({
            where: {apiBookId: bookObj.apiBookId, deletedAt: null},
        });
        expect(mockHttpAdapter.get).not.toHaveBeenCalled();
        expect(prisma.review.create).toHaveBeenCalledWith({
            data: {
                userId: AUTH_USER_ID,
                bookId: bookObj.id,
                rating: 4.5,
                review: 'Great book',
            },
            include: expect.any(Object),
        });
        expect(mockResponse.status).toHaveBeenCalledWith(201);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: true,
            message: 'Review created successfully',
            data: {review: reviewListItem},
        });
    });

    test('should return 400 when the rating is a numeric string', async () => {
        mockRequest.body = {...validBody, rating: '4'};

        await run(controller.createReview);

        expect(prisma.review.create).not.toHaveBeenCalled();
        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {message: 'rating must be a number'},
        });
    });

    test('should return 400 when the rating is out of range', async () => {
        mockRequest.body = {...validBody, rating: 6};

        await run(controller.createReview);

        expect(prisma.review.create).not.toHaveBeenCalled();
        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {message: 'rating must be between 1 and 5 in steps of 0.5'},
        });
    });

    test('should return 400 when the user already reviewed the book', async () => {
        (prisma.review.create as jest.Mock).mockRejectedValue(prismaError('P2002'));

        await run(controller.createReview);

        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {message: ERROR_MESSAGES.REVIEW.ALREADY_EXISTS},
        });
    });

    test('should return 401 when there is no authenticated user', async () => {
        mockResponse.locals = {};

        await run(controller.createReview);

        expect(mockResponse.status).toHaveBeenCalledWith(401);
        expect(prisma.review.create).not.toHaveBeenCalled();
    });
});

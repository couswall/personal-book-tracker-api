import {prisma} from '@tests/setup';
import {Request, Response} from 'express';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {
    bookshelfBookPrisma,
    bookshelfPrisma,
    removeFromBookshelfDtoObject,
} from '@tests/fixtures';
import {createBookshelfBookControllerSetup} from '@tests/presentation/bookshelfBook/controller/setup';

describe('BookshelfBookController.removeFromBookshelf tests', () => {
    const {controller, mockRequest, mockResponse} = createBookshelfBookControllerSetup();

    beforeEach(() => {
        jest.clearAllMocks();
        jest.restoreAllMocks();
    });

    test('should return a 200 status and success message when removal is successful', async () => {
        mockRequest.params = {
            bookshelfBookId: String(removeFromBookshelfDtoObject.bookshelfBookId),
        };

        (prisma.bookshelfBook.findUnique as jest.Mock).mockResolvedValue(
            bookshelfBookPrisma
        );
        (prisma.bookshelf.findUnique as jest.Mock).mockResolvedValue(bookshelfPrisma);
        (prisma.bookshelfBook.delete as jest.Mock).mockResolvedValue(bookshelfBookPrisma);
        (prisma.readingSession.updateMany as jest.Mock).mockResolvedValue({count: 2});

        await new Promise<void>((resolve) => {
            controller.removeFromBookshelf(
                mockRequest as Request,
                mockResponse as Response
            );
            setImmediate(resolve);
        });

        expect(mockResponse.status).toHaveBeenCalledWith(200);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: true,
            message: 'Book removed from bookshelf successfully',
        });
        expect(prisma.readingSession.updateMany).toHaveBeenCalledWith({
            where: {
                userId: bookshelfPrisma.userId,
                bookId: bookshelfBookPrisma.bookId,
                deletedAt: null,
            },
            data: {deletedAt: expect.any(Date)},
        });
    });

    test('should return a 400 error when bookshelfBookId param is missing', async () => {
        mockRequest.params = {};

        await new Promise<void>((resolve) => {
            controller.removeFromBookshelf(
                mockRequest as Request,
                mockResponse as Response
            );
            setImmediate(resolve);
        });

        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {message: expect.any(String)},
        });
    });

    test('should return a 400 error when bookshelfBookId is a non-numerical string', async () => {
        mockRequest.params = {bookshelfBookId: 'abc'};

        await new Promise<void>((resolve) => {
            controller.removeFromBookshelf(
                mockRequest as Request,
                mockResponse as Response
            );
            setImmediate(resolve);
        });

        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {message: 'bookshelfBookId must be a positive whole number'},
        });
    });

    test('should return a 400 error when bookshelf book does not exist', async () => {
        mockRequest.params = {
            bookshelfBookId: String(removeFromBookshelfDtoObject.bookshelfBookId),
        };

        (prisma.bookshelfBook.findUnique as jest.Mock).mockResolvedValue(null);

        await new Promise<void>((resolve) => {
            controller.removeFromBookshelf(
                mockRequest as Request,
                mockResponse as Response
            );
            setImmediate(resolve);
        });

        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {
                message: ERROR_MESSAGES.BOOKSHELF_BOOK.REMOVE_FROM_BOOKSHELF.NOT_FOUND,
            },
        });
        expect(prisma.bookshelfBook.update).not.toHaveBeenCalled();
    });
});

describe('BookshelfBookController.removeFromBookshelf ownership', () => {
    const {controller, mockRequest, mockResponse} = createBookshelfBookControllerSetup();

    beforeEach(() => jest.clearAllMocks());

    test("should return the not-found error and not delete a book on another user's bookshelf", async () => {
        mockRequest.params = {
            bookshelfBookId: String(removeFromBookshelfDtoObject.bookshelfBookId),
        };
        (prisma.bookshelfBook.findUnique as jest.Mock).mockResolvedValue(
            bookshelfBookPrisma
        );
        (prisma.bookshelf.findUnique as jest.Mock).mockResolvedValue({
            ...bookshelfPrisma,
            userId: bookshelfPrisma.userId + 1,
        });

        await new Promise<void>((resolve) => {
            controller.removeFromBookshelf(
                mockRequest as Request,
                mockResponse as Response
            );
            setImmediate(resolve);
        });

        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {message: ERROR_MESSAGES.BOOKSHELF_BOOK.NOT_FOUND},
        });
        expect(prisma.bookshelfBook.delete).not.toHaveBeenCalled();
    });

    test('should return 401 and not touch the database without an authenticated user', () => {
        const setup = createBookshelfBookControllerSetup();
        setup.mockResponse.locals = {};
        setup.mockRequest.params = {bookshelfBookId: '1'};

        setup.controller.removeFromBookshelf(
            setup.mockRequest as Request,
            setup.mockResponse as Response
        );

        expect(setup.mockResponse.status).toHaveBeenCalledWith(401);
        expect(prisma.bookshelfBook.findUnique).not.toHaveBeenCalled();
    });
});

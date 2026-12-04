import {
    CreateReviewDto,
    GetBookReviewsDto,
    ReviewIdDto,
    UpdateReviewDto,
} from '@domain/dtos';
import {CustomError} from '@domain/errors/custom.error';
import {BookRepository} from '@domain/repositories/book.repository';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {
    CreateReview,
    DeleteReview,
    GetBookReviews,
    UpdateReview,
} from '@domain/use-cases';
import {bookEntity, bookReviewsPage, reviewEntity} from '@tests/fixtures';

describe('review use cases', () => {
    const repository: jest.Mocked<ReviewRepository> = {
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        getByBook: jest.fn(),
        like: jest.fn(),
        unlike: jest.fn(),
    };
    const bookRepository: jest.Mocked<BookRepository> = {
        search: jest.fn(),
        getBookById: jest.fn(),
        fetchByIdFromAPI: jest.fn(),
        create: jest.fn(),
        findOrCreateByApiId: jest.fn(),
    };
    const userId = 1;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('CreateReview', () => {
        const useCase = new CreateReview(repository, bookRepository);
        const dto = new CreateReviewDto('abc123', 4, 'Great book');

        test('should find the local book and create the review with its id', async () => {
            bookRepository.findOrCreateByApiId.mockResolvedValue(bookEntity);
            repository.create.mockResolvedValue(reviewEntity);

            const result = await useCase.execute(dto, userId);

            expect(result).toBe(reviewEntity);
            expect(bookRepository.findOrCreateByApiId).toHaveBeenCalledWith('abc123');
            expect(repository.create).toHaveBeenCalledWith({
                userId,
                bookId: bookEntity.id,
                rating: 4,
                review: 'Great book',
            });
        });

        test('should not create the review when the book cannot be found', async () => {
            const error = CustomError.notFound('Book not found');
            bookRepository.findOrCreateByApiId.mockRejectedValue(error);

            await expect(useCase.execute(dto, userId)).rejects.toThrow(error);
            expect(repository.create).not.toHaveBeenCalled();
        });
    });

    test('UpdateReview should update the review of the authenticated user', async () => {
        repository.update.mockResolvedValue(reviewEntity);

        const result = await new UpdateReview(repository).execute(
            new UpdateReviewDto(7, 5, undefined),
            userId
        );

        expect(result).toBe(reviewEntity);
        expect(repository.update).toHaveBeenCalledWith({
            id: 7,
            userId,
            rating: 5,
            review: undefined,
        });
    });

    test('DeleteReview should delete the review of the authenticated user', async () => {
        repository.delete.mockResolvedValue(reviewEntity);

        const result = await new DeleteReview(repository).execute(
            new ReviewIdDto(7),
            userId
        );

        expect(result).toBe(reviewEntity);
        expect(repository.delete).toHaveBeenCalledWith({id: 7, userId});
    });

    test('GetBookReviews should ask for one page of the book reviews', async () => {
        repository.getByBook.mockResolvedValue(bookReviewsPage);

        const result = await new GetBookReviews(repository).execute(
            new GetBookReviewsDto('abc123', 2, 5),
            userId
        );

        expect(result).toBe(bookReviewsPage);
        expect(repository.getByBook).toHaveBeenCalledWith({
            apiBookId: 'abc123',
            userId,
            page: 2,
            limit: 5,
        });
    });
});

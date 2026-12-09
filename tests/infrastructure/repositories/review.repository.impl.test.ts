import {ReviewDatasource} from '@domain/datasources/review.datasource';
import {ReviewRepositoryImpl} from '@infrastructure/repositories/review.repository.impl';
import {
    bookReviewKey,
    bookReviewsPage,
    createReviewData,
    getBookReviewsQuery,
    likedStatus,
    reviewEntity,
    reviewListItem,
    reviewKey,
    reviewSummary,
    updateReviewData,
} from '@tests/fixtures';

describe('review.repository.impl tests', () => {
    const mockDatasource: jest.Mocked<ReviewDatasource> = {
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        getByBook: jest.fn(),
        getMineByBook: jest.fn(),
        getSummary: jest.fn(),
        like: jest.fn(),
        unlike: jest.fn(),
    };
    const repository = new ReviewRepositoryImpl(mockDatasource);

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('create() should call datasource.create() and return its result', async () => {
        mockDatasource.create.mockResolvedValue(reviewListItem);

        const result = await repository.create(createReviewData);

        expect(result).toBe(reviewListItem);
        expect(mockDatasource.create).toHaveBeenCalledWith(createReviewData);
    });

    test('update() should call datasource.update() and return its result', async () => {
        mockDatasource.update.mockResolvedValue(reviewListItem);

        const result = await repository.update(updateReviewData);

        expect(result).toBe(reviewListItem);
        expect(mockDatasource.update).toHaveBeenCalledWith(updateReviewData);
    });

    test('delete() should call datasource.delete() and return its result', async () => {
        mockDatasource.delete.mockResolvedValue(reviewEntity);

        const result = await repository.delete(reviewKey);

        expect(result).toBe(reviewEntity);
        expect(mockDatasource.delete).toHaveBeenCalledWith(reviewKey);
    });

    test('getByBook() should call datasource.getByBook() and return its result', async () => {
        mockDatasource.getByBook.mockResolvedValue(bookReviewsPage);

        const result = await repository.getByBook(getBookReviewsQuery);

        expect(result).toBe(bookReviewsPage);
        expect(mockDatasource.getByBook).toHaveBeenCalledWith(getBookReviewsQuery);
    });

    test('getMineByBook() should call datasource.getMineByBook() and return its result', async () => {
        mockDatasource.getMineByBook.mockResolvedValue(reviewListItem);

        const result = await repository.getMineByBook(bookReviewKey);

        expect(result).toBe(reviewListItem);
        expect(mockDatasource.getMineByBook).toHaveBeenCalledWith(bookReviewKey);
    });

    test('getSummary() should call datasource.getSummary() and return its result', async () => {
        mockDatasource.getSummary.mockResolvedValue(reviewSummary);

        const result = await repository.getSummary('abc123');

        expect(result).toBe(reviewSummary);
        expect(mockDatasource.getSummary).toHaveBeenCalledWith('abc123');
    });

    test.each(['like', 'unlike'] as const)(
        '%s() should call the datasource and return its result',
        async (method) => {
            mockDatasource[method].mockResolvedValue(likedStatus);

            const result = await repository[method](reviewKey);

            expect(result).toBe(likedStatus);
            expect(mockDatasource[method]).toHaveBeenCalledWith(reviewKey);
        }
    );
});

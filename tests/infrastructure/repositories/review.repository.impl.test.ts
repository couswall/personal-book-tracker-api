import {ReviewDatasource} from '@domain/datasources/review.datasource';
import {ReviewRepositoryImpl} from '@infrastructure/repositories/review.repository.impl';
import {
    bookReviewsPage,
    createReviewData,
    getBookReviewsQuery,
    reviewEntity,
    reviewKey,
    updateReviewData,
} from '@tests/fixtures';

describe('review.repository.impl tests', () => {
    const mockDatasource: jest.Mocked<ReviewDatasource> = {
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        getByBook: jest.fn(),
    };
    const repository = new ReviewRepositoryImpl(mockDatasource);

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('create() should call datasource.create() and return its result', async () => {
        mockDatasource.create.mockResolvedValue(reviewEntity);

        const result = await repository.create(createReviewData);

        expect(result).toBe(reviewEntity);
        expect(mockDatasource.create).toHaveBeenCalledWith(createReviewData);
    });

    test('update() should call datasource.update() and return its result', async () => {
        mockDatasource.update.mockResolvedValue(reviewEntity);

        const result = await repository.update(updateReviewData);

        expect(result).toBe(reviewEntity);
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
});

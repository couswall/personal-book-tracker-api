import {ApiBookIdDto} from '@domain/dtos';
import {CustomError} from '@domain/errors/custom.error';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {GetReviewSummary} from '@domain/use-cases';
import {reviewSummary} from '@tests/fixtures';

describe('GetReviewSummary use case', () => {
    const repository: jest.Mocked<ReviewRepository> = {
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        getByBook: jest.fn(),
        getMineByBook: jest.fn(),
        getSummary: jest.fn(),
        like: jest.fn(),
        unlike: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('should ask the repository for the rating breakdown of the book', async () => {
        repository.getSummary.mockResolvedValue(reviewSummary);

        const result = await new GetReviewSummary(repository).execute(
            new ApiBookIdDto('abc123')
        );

        expect(result).toBe(reviewSummary);
        expect(repository.getSummary).toHaveBeenCalledWith('abc123');
    });

    test('should pass on repository errors', async () => {
        const error = CustomError.internalServer('Database error');
        repository.getSummary.mockRejectedValue(error);

        await expect(
            new GetReviewSummary(repository).execute(new ApiBookIdDto('abc123'))
        ).rejects.toBe(error);
    });
});

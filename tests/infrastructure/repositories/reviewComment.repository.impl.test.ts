import {ReviewCommentDatasource} from '@domain/datasources/reviewComment.datasource';
import {ReviewCommentRepositoryImpl} from '@infrastructure/repositories/reviewComment.repository.impl';
import {
    createReviewCommentData,
    getReviewCommentsQuery,
    reviewCommentEntity,
    reviewCommentListItem,
    reviewCommentKey,
    reviewCommentsPage,
    updateReviewCommentData,
} from '@tests/fixtures';

describe('reviewComment.repository.impl tests', () => {
    const mockDatasource: jest.Mocked<ReviewCommentDatasource> = {
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        getByReview: jest.fn(),
    };
    const repository = new ReviewCommentRepositoryImpl(mockDatasource);

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('create() should call datasource.create() and return its result', async () => {
        mockDatasource.create.mockResolvedValue(reviewCommentListItem);

        const result = await repository.create(createReviewCommentData);

        expect(result).toBe(reviewCommentListItem);
        expect(mockDatasource.create).toHaveBeenCalledWith(createReviewCommentData);
    });

    test('update() should call datasource.update() and return its result', async () => {
        mockDatasource.update.mockResolvedValue(reviewCommentListItem);

        const result = await repository.update(updateReviewCommentData);

        expect(result).toBe(reviewCommentListItem);
        expect(mockDatasource.update).toHaveBeenCalledWith(updateReviewCommentData);
    });

    test('delete() should call datasource.delete() and return its result', async () => {
        mockDatasource.delete.mockResolvedValue(reviewCommentEntity);

        const result = await repository.delete(reviewCommentKey);

        expect(result).toBe(reviewCommentEntity);
        expect(mockDatasource.delete).toHaveBeenCalledWith(reviewCommentKey);
    });

    test('getByReview() should call datasource.getByReview() and return its result', async () => {
        mockDatasource.getByReview.mockResolvedValue(reviewCommentsPage);

        const result = await repository.getByReview(getReviewCommentsQuery);

        expect(result).toBe(reviewCommentsPage);
        expect(mockDatasource.getByReview).toHaveBeenCalledWith(getReviewCommentsQuery);
    });
});

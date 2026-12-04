import {ReviewCommentEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewCommentData,
    IGetReviewCommentsQuery,
    IReviewCommentKey,
    IReviewCommentListItem,
    IUpdateReviewCommentData,
} from '@domain/interfaces/reviewComment.interfaces';
import {ReviewCommentRepository} from '@domain/repositories/reviewComment.repository';
import {
    createReviewCommentData,
    getReviewCommentsQuery,
    reviewCommentEntity,
    reviewCommentKey,
    reviewCommentListItem,
    reviewCommentsPage,
    updateReviewCommentData,
} from '@tests/fixtures';

describe('reviewComment.repository tests', () => {
    class MockReviewCommentRepository implements ReviewCommentRepository {
        async create(_data: ICreateReviewCommentData): Promise<IReviewCommentListItem> {
            return reviewCommentListItem;
        }
        async update(_data: IUpdateReviewCommentData): Promise<IReviewCommentListItem> {
            return reviewCommentListItem;
        }
        async delete(_key: IReviewCommentKey): Promise<ReviewCommentEntity> {
            return reviewCommentEntity;
        }
        async getByReview(
            _query: IGetReviewCommentsQuery
        ): Promise<IPaginatedResult<IReviewCommentListItem>> {
            return reviewCommentsPage;
        }
    }

    const repository = new MockReviewCommentRepository();

    test('abstract class should include all its methods', () => {
        expect(typeof repository.create).toBe('function');
        expect(typeof repository.update).toBe('function');
        expect(typeof repository.delete).toBe('function');
        expect(typeof repository.getByReview).toBe('function');
    });

    test.each([
        ['create', () => repository.create(createReviewCommentData)],
        ['update', () => repository.update(updateReviewCommentData)],
    ])('%s() should return the saved item with its author', async (_name, call) => {
        await expect(call()).resolves.toEqual(reviewCommentListItem);
    });

    test('delete() should return a ReviewCommentEntity', async () => {
        await expect(repository.delete(reviewCommentKey)).resolves.toBeInstanceOf(
            ReviewCommentEntity
        );
    });

    test('getByReview() should return a page of comments', async () => {
        await expect(repository.getByReview(getReviewCommentsQuery)).resolves.toEqual(
            reviewCommentsPage
        );
    });
});

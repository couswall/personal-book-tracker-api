import {ReviewCommentDatasource} from '@domain/datasources/reviewComment.datasource';
import {ReviewCommentEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewCommentData,
    IGetReviewCommentsQuery,
    IReviewCommentKey,
    IReviewCommentListItem,
    IUpdateReviewCommentData,
} from '@domain/interfaces/reviewComment.interfaces';
import {
    createReviewCommentData,
    getReviewCommentsQuery,
    reviewCommentEntity,
    reviewCommentKey,
    reviewCommentListItem,
    reviewCommentsPage,
    updateReviewCommentData,
} from '@tests/fixtures';

describe('reviewComment.datasource tests', () => {
    class MockReviewCommentDatasource implements ReviewCommentDatasource {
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

    const datasource = new MockReviewCommentDatasource();

    test('abstract class should include all its methods', () => {
        expect(typeof datasource.create).toBe('function');
        expect(typeof datasource.update).toBe('function');
        expect(typeof datasource.delete).toBe('function');
        expect(typeof datasource.getByReview).toBe('function');
    });

    test.each([
        ['create', () => datasource.create(createReviewCommentData)],
        ['update', () => datasource.update(updateReviewCommentData)],
    ])('%s() should return the saved item with its author', async (_name, call) => {
        await expect(call()).resolves.toEqual(reviewCommentListItem);
    });

    test('delete() should return a ReviewCommentEntity', async () => {
        await expect(datasource.delete(reviewCommentKey)).resolves.toBeInstanceOf(
            ReviewCommentEntity
        );
    });

    test('getByReview() should return a page of comments', async () => {
        await expect(datasource.getByReview(getReviewCommentsQuery)).resolves.toEqual(
            reviewCommentsPage
        );
    });
});

import {ReviewDatasource} from '@domain/datasources/review.datasource';
import {ReviewEntity} from '@domain/entities';
import {
    ICreateReviewData,
    IReviewKey,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';
import {
    createReviewData,
    reviewEntity,
    reviewKey,
    updateReviewData,
} from '@tests/fixtures';

describe('review.datasource tests', () => {
    class MockReviewDatasource implements ReviewDatasource {
        async create(_data: ICreateReviewData): Promise<ReviewEntity> {
            return reviewEntity;
        }
        async update(_data: IUpdateReviewData): Promise<ReviewEntity> {
            return reviewEntity;
        }
        async delete(_key: IReviewKey): Promise<ReviewEntity> {
            return reviewEntity;
        }
    }

    const datasource = new MockReviewDatasource();

    test('abstract class should include all its methods', () => {
        expect(typeof datasource.create).toBe('function');
        expect(typeof datasource.update).toBe('function');
        expect(typeof datasource.delete).toBe('function');
    });

    test.each([
        ['create', () => datasource.create(createReviewData)],
        ['update', () => datasource.update(updateReviewData)],
        ['delete', () => datasource.delete(reviewKey)],
    ])('%s() should return a ReviewEntity', async (_name, call) => {
        await expect(call()).resolves.toBeInstanceOf(ReviewEntity);
    });
});

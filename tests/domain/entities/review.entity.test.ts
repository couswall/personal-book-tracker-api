import {ReviewEntity} from '@domain/entities';
import {reviewObject} from '@tests/fixtures';

describe('review.entity tests', () => {
    test('should create a ReviewEntity from valid properties', () => {
        const {id, bookId, userId, rating, review, createdAt, updatedAt} = reviewObject;

        const entity = new ReviewEntity(
            id,
            bookId,
            userId,
            rating,
            review,
            createdAt,
            updatedAt
        );

        expect(entity).toBeInstanceOf(ReviewEntity);
        expect(entity).toEqual(reviewObject);
    });

    test('fromObject() should create a ReviewEntity from a valid object', () => {
        const entity = ReviewEntity.fromObject(reviewObject);

        expect(entity).toBeInstanceOf(ReviewEntity);
        expect(entity).toEqual(reviewObject);
    });

    test('fromObject() should keep a review without text as null', () => {
        const entity = ReviewEntity.fromObject({...reviewObject, review: null});

        expect(entity.review).toBeNull();
    });
});

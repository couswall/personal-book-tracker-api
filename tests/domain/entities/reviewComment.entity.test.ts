import {ReviewCommentEntity} from '@domain/entities';
import {reviewCommentObject} from '@tests/fixtures';

describe('reviewComment.entity tests', () => {
    test('should create a ReviewCommentEntity from valid properties', () => {
        const {id, reviewId, userId, content, createdAt, updatedAt} = reviewCommentObject;

        const entity = new ReviewCommentEntity(
            id,
            reviewId,
            userId,
            content,
            createdAt,
            updatedAt
        );

        expect(entity).toBeInstanceOf(ReviewCommentEntity);
        expect(entity).toEqual(reviewCommentObject);
    });

    test('fromObject() should create a ReviewCommentEntity from a valid object', () => {
        const entity = ReviewCommentEntity.fromObject(reviewCommentObject);

        expect(entity).toBeInstanceOf(ReviewCommentEntity);
        expect(entity).toEqual(reviewCommentObject);
    });
});

import {IReviewCommentFromObject} from '@domain/interfaces/reviewComment.interfaces';

export class ReviewCommentEntity {
    constructor(
        public id: number,
        public reviewId: number,
        public userId: number,
        public content: string,
        public createdAt: Date,
        public updatedAt: Date
    ) {}

    static fromObject(object: IReviewCommentFromObject): ReviewCommentEntity {
        return new ReviewCommentEntity(
            object.id,
            object.reviewId,
            object.userId,
            object.content,
            object.createdAt,
            object.updatedAt
        );
    }
}

import {IReviewFromObject} from '@domain/interfaces/review.interfaces';

export class ReviewEntity {
    constructor(
        public id: number,
        public bookId: number,
        public userId: number,
        public rating: number,
        public review: string | null,
        public createdAt: Date,
        public updatedAt: Date
    ) {}

    static fromObject(object: IReviewFromObject): ReviewEntity {
        return new ReviewEntity(
            object.id,
            object.bookId,
            object.userId,
            object.rating,
            object.review,
            object.createdAt,
            object.updatedAt
        );
    }
}

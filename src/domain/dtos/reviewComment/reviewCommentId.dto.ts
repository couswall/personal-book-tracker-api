import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseCommentId, parseReviewId} from '@domain/dtos/reviewComment/helpers';
import {IReviewCommentIdDto} from '@domain/interfaces/reviewComment.interfaces';

export class ReviewCommentIdDto {
    constructor(
        public readonly reviewId: number,
        public readonly commentId: number
    ) {}

    static create(object?: IReviewCommentIdDto): [string?, ReviewCommentIdDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [reviewIdError, reviewId = 0] = parseReviewId(object.reviewId);
        if (reviewIdError) return [reviewIdError];

        const [commentIdError, commentId = 0] = parseCommentId(object.commentId);
        if (commentIdError) return [commentIdError];

        return [undefined, new ReviewCommentIdDto(reviewId, commentId)];
    }
}

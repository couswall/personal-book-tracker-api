import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseCommentContent, parseReviewId} from '@domain/dtos/reviewComment/helpers';
import {ICreateReviewCommentDto} from '@domain/interfaces/reviewComment.interfaces';

export class CreateReviewCommentDto {
    constructor(
        public readonly reviewId: number,
        public readonly content: string
    ) {}

    static create(object?: ICreateReviewCommentDto): [string?, CreateReviewCommentDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [reviewIdError, reviewId = 0] = parseReviewId(object.reviewId);
        if (reviewIdError) return [reviewIdError];

        const [contentError, content = ''] = parseCommentContent(object.content);
        if (contentError) return [contentError];

        return [undefined, new CreateReviewCommentDto(reviewId, content)];
    }
}

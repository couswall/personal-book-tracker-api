import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseCommentContent} from '@domain/dtos/reviewComment/helpers';
import {ReviewCommentIdDto} from '@domain/dtos/reviewComment/reviewCommentId.dto';
import {IUpdateReviewCommentDto} from '@domain/interfaces/reviewComment.interfaces';

export class UpdateReviewCommentDto {
    constructor(
        public readonly reviewId: number,
        public readonly commentId: number,
        public readonly content: string
    ) {}

    static create(object?: IUpdateReviewCommentDto): [string?, UpdateReviewCommentDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [idError, ids] = ReviewCommentIdDto.create(object);
        if (idError || !ids) return [idError];

        const [contentError, content = ''] = parseCommentContent(object.content);
        if (contentError) return [contentError];

        return [
            undefined,
            new UpdateReviewCommentDto(ids.reviewId, ids.commentId, content),
        ];
    }
}

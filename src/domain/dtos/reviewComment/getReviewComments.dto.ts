import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseReviewId} from '@domain/dtos/reviewComment/helpers';
import {parsePagination} from '@domain/dtos/shared';
import {IGetReviewCommentsDto} from '@domain/interfaces/reviewComment.interfaces';

export class GetReviewCommentsDto {
    constructor(
        public readonly reviewId: number,
        public readonly page: number,
        public readonly limit: number
    ) {}

    static create(object?: IGetReviewCommentsDto): [string?, GetReviewCommentsDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [reviewIdError, reviewId = 0] = parseReviewId(object.reviewId);
        if (reviewIdError) return [reviewIdError];

        const [paginationError, pagination] = parsePagination(object);
        if (paginationError || !pagination) return [paginationError];

        return [
            undefined,
            new GetReviewCommentsDto(reviewId, pagination.page, pagination.limit),
        ];
    }
}

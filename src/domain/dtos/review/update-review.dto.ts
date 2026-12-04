import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {REVIEW_DTO_ERRORS} from '@domain/constants/review.constants';
import {parseRating, parseReviewText} from '@domain/dtos/review/helpers';
import {optional, parseNumericParam} from '@domain/dtos/shared';
import {IUpdateReviewDto} from '@domain/interfaces/review.interfaces';

export class UpdateReviewDto {
    constructor(
        public readonly id: number,
        public readonly rating?: number,
        public readonly review?: string | null
    ) {}

    static create(object?: IUpdateReviewDto): [string?, UpdateReviewDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [idError, id = 0] = parseNumericParam('id', object.id);
        if (idError) return [idError];

        if (object.rating === undefined && object.review === undefined)
            return [REVIEW_DTO_ERRORS.NOTHING_TO_UPDATE];

        const [ratingError, rating] = optional(object.rating, parseRating);
        if (ratingError) return [ratingError];

        const [reviewError, review] = optional(object.review, parseReviewText);
        if (reviewError) return [reviewError];

        return [undefined, new UpdateReviewDto(id, rating, review)];
    }
}

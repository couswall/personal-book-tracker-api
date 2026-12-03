import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {REVIEW_DTO_ERRORS} from '@domain/constants/review.constants';
import {isValidRequiredNumber} from '@domain/dtos/book/helpers';
import {parseOptionalRating, parseOptionalReviewText} from '@domain/dtos/review/helpers';
import {IUpdateReviewDto} from '@domain/interfaces/review.interfaces';

/**
 * A field left undefined means "don't change it".
 * `review: null` (or blank text) means "remove the text".
 */
export class UpdateReviewDto {
    constructor(
        public readonly id: number,
        public readonly rating?: number,
        public readonly review?: string | null
    ) {}

    static create(object?: IUpdateReviewDto): [string?, UpdateReviewDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [idError, id = 0] = isValidRequiredNumber('id', object.id);
        if (idError) return [idError];

        if (object.rating === undefined && object.review === undefined)
            return [REVIEW_DTO_ERRORS.NOTHING_TO_UPDATE];

        const [ratingError, rating] = parseOptionalRating(object.rating);
        if (ratingError) return [ratingError];

        const [reviewError, review] = parseOptionalReviewText(object.review);
        if (reviewError) return [reviewError];

        return [undefined, new UpdateReviewDto(id, rating, review)];
    }
}

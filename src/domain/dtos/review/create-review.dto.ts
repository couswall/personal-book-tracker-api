import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseRating, parseReviewText} from '@domain/dtos/review/helpers';
import {parseApiBookId} from '@domain/dtos/shared';
import {ICreateReviewDto} from '@domain/interfaces/review.interfaces';

export class CreateReviewDto {
    constructor(
        public readonly apiBookId: string,
        public readonly rating: number,
        public readonly review: string | null
    ) {}

    static create(object?: ICreateReviewDto): [string?, CreateReviewDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [apiBookIdError, apiBookId = ''] = parseApiBookId(object.apiBookId);
        if (apiBookIdError) return [apiBookIdError];

        const [ratingError, rating = 0] = parseRating(object.rating);
        if (ratingError) return [ratingError];

        const [reviewError, review = null] = parseReviewText(object.review);
        if (reviewError) return [reviewError];

        return [undefined, new CreateReviewDto(apiBookId, rating, review)];
    }
}

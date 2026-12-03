import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {isValidString} from '@domain/dtos/book/helpers';
import {parseRating, parseReviewText} from '@domain/dtos/review/helpers';
import {ICreateReviewDto} from '@domain/interfaces/review.interfaces';

export class CreateReviewDto {
    constructor(
        public readonly apiBookId: string,
        public readonly rating: number,
        public readonly review: string | null
    ) {}

    static create(object?: ICreateReviewDto): [string?, CreateReviewDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [apiBookIdError, apiBookId = ''] = isValidString(
            'apiBookId',
            object.apiBookId,
            0,
            15
        );
        if (apiBookIdError) return [apiBookIdError];

        const [ratingError, rating = 0] = parseRating(object.rating);
        if (ratingError) return [ratingError];

        const [reviewError, review = null] = parseReviewText(object.review);
        if (reviewError) return [reviewError];

        return [undefined, new CreateReviewDto(apiBookId, rating, review)];
    }
}

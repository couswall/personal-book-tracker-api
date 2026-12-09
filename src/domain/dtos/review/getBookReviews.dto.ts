import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseRatingFilter, parseReviewSort} from '@domain/dtos/review/helpers';
import {parseApiBookId, parsePagination} from '@domain/dtos/shared';
import {IGetBookReviewsDto, ReviewSort} from '@domain/interfaces/review.interfaces';

export class GetBookReviewsDto {
    constructor(
        public readonly apiBookId: string,
        public readonly page: number,
        public readonly limit: number,
        public readonly rating: number | null,
        public readonly sort: ReviewSort
    ) {}

    static create(object?: IGetBookReviewsDto): [string?, GetBookReviewsDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [apiBookIdError, apiBookId = ''] = parseApiBookId(object.apiBookId);
        if (apiBookIdError) return [apiBookIdError];

        const [paginationError, pagination] = parsePagination(object);
        if (paginationError || !pagination) return [paginationError];

        const [ratingError, rating] = parseRatingFilter(object.rating);
        if (ratingError || rating === undefined) return [ratingError];

        const [sortError, sort] = parseReviewSort(object.sort);
        if (sortError || !sort) return [sortError];

        return [
            undefined,
            new GetBookReviewsDto(
                apiBookId,
                pagination.page,
                pagination.limit,
                rating,
                sort
            ),
        ];
    }
}

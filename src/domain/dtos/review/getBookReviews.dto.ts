import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parsePagination, parseString} from '@domain/dtos/shared';
import {IGetBookReviewsDto} from '@domain/interfaces/review.interfaces';

/** GET /api/review/book/:apiBookId?page&limit */
export class GetBookReviewsDto {
    constructor(
        public readonly apiBookId: string,
        public readonly page: number,
        public readonly limit: number
    ) {}

    static create(object?: IGetBookReviewsDto): [string?, GetBookReviewsDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [apiBookIdError, apiBookId = ''] = parseString(
            'apiBookId',
            object.apiBookId,
            {max: 15}
        );
        if (apiBookIdError) return [apiBookIdError];

        const [paginationError, pagination] = parsePagination(object);
        if (paginationError || !pagination) return [paginationError];

        return [
            undefined,
            new GetBookReviewsDto(apiBookId, pagination.page, pagination.limit),
        ];
    }
}

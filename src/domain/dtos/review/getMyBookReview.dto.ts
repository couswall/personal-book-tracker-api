import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseApiBookId} from '@domain/dtos/shared';
import {IGetMyBookReviewDto} from '@domain/interfaces/review.interfaces';

export class GetMyBookReviewDto {
    constructor(public readonly apiBookId: string) {}

    static create(object?: IGetMyBookReviewDto): [string?, GetMyBookReviewDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [apiBookIdError, apiBookId = ''] = parseApiBookId(object.apiBookId);
        if (apiBookIdError) return [apiBookIdError];

        return [undefined, new GetMyBookReviewDto(apiBookId)];
    }
}

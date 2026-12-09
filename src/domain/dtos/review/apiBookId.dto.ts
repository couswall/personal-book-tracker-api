import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseApiBookId} from '@domain/dtos/shared';
import {IApiBookIdDto} from '@domain/interfaces/review.interfaces';

export class ApiBookIdDto {
    constructor(public readonly apiBookId: string) {}

    static create(object?: IApiBookIdDto): [string?, ApiBookIdDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [apiBookIdError, apiBookId = ''] = parseApiBookId(object.apiBookId);
        if (apiBookIdError) return [apiBookIdError];

        return [undefined, new ApiBookIdDto(apiBookId)];
    }
}

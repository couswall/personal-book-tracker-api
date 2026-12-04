import {parseApiBookId} from '@domain/dtos/shared';

export class GetBookshelvesWithStatusDto {
    constructor(public readonly apiBookId: string) {}

    static create(object: {apiBookId?: string}): [string?, GetBookshelvesWithStatusDto?] {
        const [apiBookIdError, trimmedApiBookId = ''] = parseApiBookId(object.apiBookId);
        if (apiBookIdError) return [apiBookIdError];

        return [undefined, new GetBookshelvesWithStatusDto(trimmedApiBookId)];
    }
}

import {parseString} from '@domain/dtos/shared';

export class GetBookshelvesWithStatusDto {
    constructor(public readonly apiBookId: string) {}

    static create(object: {apiBookId?: string}): [string?, GetBookshelvesWithStatusDto?] {
        const [apiBookIdError, trimmedApiBookId = ''] = parseString(
            'apiBookId',
            object.apiBookId,
            {max: 15}
        );
        if (apiBookIdError) return [apiBookIdError];

        return [undefined, new GetBookshelvesWithStatusDto(trimmedApiBookId)];
    }
}

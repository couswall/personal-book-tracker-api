import {parseString} from '@domain/dtos/shared';

export class GetBookByIdDto {
    constructor(public readonly bookId: string) {}

    static create(bookId?: string): [string?, GetBookByIdDto?] {
        const [bookIdError, trimmedBookId = ''] = parseString('bookId', bookId, {
            max: 30,
        });
        if (bookIdError) return [bookIdError];

        return [undefined, new GetBookByIdDto(trimmedBookId)];
    }
}

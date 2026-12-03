import {parseFinishedAt} from '@domain/dtos/bookshelfBook/helpers';
import {parseNumber, parseString} from '@domain/dtos/shared';
import {IAddToBookshelfDto} from '@domain/interfaces/bookshelfBook.interfaces';

export class AddToBookshelfDto {
    // bookId and totalPages are set by the use-case, never by the client.
    constructor(
        public readonly bookshelfId: number,
        public readonly apiBookId: string,
        public bookId?: number,
        public totalPages?: number | null,
        public bookshelfType?: string,
        public readonly finishedAt?: Date | null
    ) {}

    private static parseBookshelfType(bookshelfType?: string): [string?, string?] {
        if (!bookshelfType) return [undefined, bookshelfType];
        return parseString('bookshelfType', bookshelfType);
    }

    static create(object: IAddToBookshelfDto): [string?, AddToBookshelfDto?] {
        let {apiBookId, bookshelfType} = object;

        const [bookshelfIdError, bookshelfId = 0] = parseNumber(
            'bookshelfId',
            object.bookshelfId
        );
        if (bookshelfIdError) return [bookshelfIdError];

        const [apiBookIdError, trimmedApiBookId = ''] = parseString(
            'apiBookId',
            apiBookId,
            {max: 15}
        );
        if (apiBookIdError) return [apiBookIdError];
        apiBookId = trimmedApiBookId;

        const [bookshelfTypeError, trimmedBookshelfType] =
            AddToBookshelfDto.parseBookshelfType(bookshelfType);
        if (bookshelfTypeError) return [bookshelfTypeError];
        bookshelfType = trimmedBookshelfType;

        const [finishedAtError, finishedAt] = parseFinishedAt(object.finishedAt);
        if (finishedAtError) return [finishedAtError];

        return [
            undefined,
            new AddToBookshelfDto(
                bookshelfId,
                apiBookId,
                undefined,
                null,
                bookshelfType,
                finishedAt
            ),
        ];
    }
}

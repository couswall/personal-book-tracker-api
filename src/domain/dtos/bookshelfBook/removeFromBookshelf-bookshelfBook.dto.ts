import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseIdParam} from '@domain/dtos/shared';
import {IRemoveFromBookshelfDto} from '@domain/interfaces/bookshelfBook.interfaces';

export class RemoveFromBookshelfDto {
    constructor(public readonly bookshelfBookId: number) {}

    static create(object?: IRemoveFromBookshelfDto): [string?, RemoveFromBookshelfDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];
        let {bookshelfBookId} = object;

        const [bookshelfBookIdError, parsedBookshelfBookId = 0] = parseIdParam(
            'bookshelfBookId',
            bookshelfBookId
        );
        if (bookshelfBookIdError) return [bookshelfBookIdError];
        bookshelfBookId = parsedBookshelfBookId;

        return [undefined, new RemoveFromBookshelfDto(bookshelfBookId)];
    }
}

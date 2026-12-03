import {BookshelfType} from '@/generated/prisma';
import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseFinishedAt} from '@domain/dtos/bookshelfBook/helpers';
import {parseNumber} from '@domain/dtos/shared';
import {IUpdateBookshelfDto} from '@domain/interfaces/bookshelfBook.interfaces';

export class UpdateBookshelfDto {
    constructor(
        public readonly bookshelfBookId: number,
        public readonly bookshelfId: number,
        public bookshelfType?: BookshelfType,
        public readonly finishedAt?: Date | null
    ) {}

    static create(object?: IUpdateBookshelfDto): [string?, UpdateBookshelfDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];
        const [bookshelfBookIdError, bookshelfBookId = 0] = parseNumber(
            'bookshelfBookId',
            object.bookshelfBookId
        );
        if (bookshelfBookIdError) return [bookshelfBookIdError];

        const [bookshelfIdError, bookshelfId = 0] = parseNumber(
            'bookshelfId',
            object.bookshelfId
        );
        if (bookshelfIdError) return [bookshelfIdError];

        const [finishedAtError, finishedAt] = parseFinishedAt(object.finishedAt);
        if (finishedAtError) return [finishedAtError];

        return [
            undefined,
            new UpdateBookshelfDto(bookshelfBookId, bookshelfId, undefined, finishedAt),
        ];
    }
}

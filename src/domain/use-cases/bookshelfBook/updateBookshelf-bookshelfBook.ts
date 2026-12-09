import {BookshelfType} from '@/generated/prisma';
import {UpdateBookshelfDto} from '@domain/dtos';
import {BookshelfBookEntity} from '@domain/entities';
import {BookRepository} from '@domain/repositories/book.repository';
import {BookshelfRepository} from '@domain/repositories/bookshelf.repository';
import {BookshelfBookRepository} from '@domain/repositories/bookshelfBook.repository';
import {ReadingSessionRepository} from '@domain/repositories/readingSession.repository';
import {
    getOwnedBookshelf,
    getOwnedBookshelfBook,
} from '@domain/use-cases/bookshelfBook/ownership.helpers';
import {
    assertCanFinishReadingSession,
    discardOpenSession,
    finishReadingSession,
    startReadingSession,
} from '@domain/use-cases/bookshelfBook/readingSession.helpers';
import {UpdateBookshelfUseCase} from '@domain/use-cases/interfaces/bookshelfBook.interfaces';

export class UpdateBookshelf implements UpdateBookshelfUseCase {
    constructor(
        public readonly repository: BookshelfBookRepository,
        public readonly bookRepository: BookRepository,
        public readonly bookshelfRepository: BookshelfRepository,
        public readonly readingSessionRepository: ReadingSessionRepository
    ) {}

    async execute(
        updateBookshelfDto: UpdateBookshelfDto,
        userId: number
    ): Promise<BookshelfBookEntity> {
        const {bookshelfBookId, bookshelfId, finishedAt} = updateBookshelfDto;

        const {bookshelf: currentBookshelf, bookshelfBook: ownedBookshelfBook} =
            await getOwnedBookshelfBook(
                this.repository,
                this.bookshelfRepository,
                bookshelfBookId,
                userId
            );
        const {type} = await getOwnedBookshelf(
            this.bookshelfRepository,
            bookshelfId,
            userId
        );

        updateBookshelfDto.bookshelfType = type;
        const isMove = currentBookshelf.id !== bookshelfId;

        if (isMove && finishesReading(type, currentBookshelf.type, finishedAt))
            await assertCanFinishReadingSession(
                this.readingSessionRepository,
                userId,
                ownedBookshelfBook.bookId,
                finishedAt
            );

        const bookshelfBook = await this.repository.updateBookshelf(updateBookshelfDto);

        if (!isMove) return bookshelfBook;

        await this.syncReadingSession(
            updateBookshelfDto,
            currentBookshelf.type,
            userId,
            bookshelfBook.bookId
        );

        return bookshelfBook;
    }

    private async syncReadingSession(
        {bookshelfType, finishedAt}: UpdateBookshelfDto,
        previousType: BookshelfType,
        userId: number,
        bookId: number
    ): Promise<void> {
        const repository = this.readingSessionRepository;
        const wasReading = previousType === BookshelfType.CURRENTLY_READING;

        // Moves never delete past finishes; mistakes are fixed by editing the reads.
        if (wasReading && bookshelfType === BookshelfType.TO_BE_READ)
            await discardOpenSession(repository, userId, bookId);

        if (bookshelfType === BookshelfType.CURRENTLY_READING)
            await startReadingSession(repository, userId, bookId);

        if (finishesReading(bookshelfType, previousType, finishedAt))
            await finishReadingSession(repository, userId, bookId, finishedAt);
    }
}

// Only a book that was being read is known to be finished now; otherwise
// a finish is only recorded when the client sends its date.
const finishesReading = (
    targetType: BookshelfType | undefined,
    previousType: BookshelfType,
    finishedAt: Date | null | undefined
): boolean =>
    targetType === BookshelfType.READ &&
    (previousType === BookshelfType.CURRENTLY_READING || finishedAt !== undefined);

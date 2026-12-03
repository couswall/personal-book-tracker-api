import {AddToBookshelfDto} from '@domain/dtos';
import {IAddToBookshelfDto} from '@domain/interfaces/bookshelfBook.interfaces';
import {addToBookshelfDtoObject} from '@tests/fixtures';

describe('AddToBookshelfDto create() tests', () => {
    test('should return an AddToBookshelfDto from a valid object', () => {
        const [error, dto] = AddToBookshelfDto.create(addToBookshelfDtoObject);

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(AddToBookshelfDto);
        expect(dto?.apiBookId).toBe(addToBookshelfDtoObject.apiBookId);
        expect(dto?.bookshelfId).toBe(addToBookshelfDtoObject.bookshelfId);
    });
    test('should return an AddToBookshelfDto with all optional fields', () => {
        const completeObject = {...addToBookshelfDtoObject, bookshelfType: 'reading'};

        const [error, dto] = AddToBookshelfDto.create(completeObject);

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(AddToBookshelfDto);
        expect(dto?.apiBookId).toBe(completeObject.apiBookId);
        expect(dto?.bookshelfId).toBe(completeObject.bookshelfId);
        expect(dto?.bookshelfType).toBe(completeObject.bookshelfType);
    });
    test('should ignore bookId and totalPages sent by the client', () => {
        const body = {...addToBookshelfDtoObject, bookId: 999, totalPages: 'abc'};

        const [error, dto] = AddToBookshelfDto.create(body);

        expect(error).toBeUndefined();
        expect(dto?.bookId).toBeUndefined();
        expect(dto?.totalPages).toBeNull();
    });
    test('should trim apiBookId and bookshelfType', () => {
        const objectWithWhitespace: IAddToBookshelfDto = {
            bookshelfId: 5,
            apiBookId: '  api123  ',
            bookshelfType: '  reading  ',
        };

        const [error, dto] = AddToBookshelfDto.create(objectWithWhitespace);

        expect(error).toBeUndefined();
        expect(dto?.apiBookId).toBe('api123');
        expect(dto?.bookshelfType).toBe('reading');
    });
    describe('body numbers must be real JSON numbers', () => {
        test.each(['4', '', true, [4]])('should reject bookshelfId = %j', (value) => {
            const [error, dto] = AddToBookshelfDto.create({
                ...addToBookshelfDtoObject,
                bookshelfId: value,
            });

            expect(error).toBe('bookshelfId must be a number');
            expect(dto).toBeUndefined();
        });
    });

    describe('bookshelfId validation', () => {
        test('should return an error when bookshelfId is missing', () => {
            const invalidObject = {
                apiBookId: 'apiBookId123',
            } as unknown as IAddToBookshelfDto;
            const [error, dto] = AddToBookshelfDto.create(invalidObject);

            expect(error).toBe('bookshelfId is required');
            expect(dto).toBeUndefined();
        });

        test('should return an error when bookshelfId is not a number', () => {
            const invalidObject: IAddToBookshelfDto = {
                bookshelfId: 'not-a-number',
                apiBookId: 'apiBookId123',
            };

            const [error, dto] = AddToBookshelfDto.create(invalidObject);

            expect(error).toBe('bookshelfId must be a number');
            expect(dto).toBeUndefined();
        });
    });

    describe('apiBookId  validation', () => {
        test('should return an error when apiBookId is missing', () => {
            const invalidObject = {bookshelfId: 5} as unknown as IAddToBookshelfDto;

            const [error, dto] = AddToBookshelfDto.create(invalidObject);

            expect(error).toBe('apiBookId is required');
            expect(dto).toBeUndefined();
        });

        test('should return an error when apiBookId is an empty string', () => {
            const invalidObject: IAddToBookshelfDto = {
                bookshelfId: 5,
                apiBookId: '',
            };

            const [error, dto] = AddToBookshelfDto.create(invalidObject);

            expect(error).toBe('apiBookId is required');
            expect(dto).toBeUndefined();
        });

        test('should return an error when apiBookId is too long', () => {
            const invalidObject = {bookshelfId: 5, apiBookId: 'a'.repeat(16)};

            const [error, dto] = AddToBookshelfDto.create(invalidObject);

            expect(error).toBe('apiBookId must contain at most 15 characters long');
            expect(dto).toBeUndefined();
        });

        test('should return an error when apiBookId contains only whitespace', () => {
            const invalidObject = {bookshelfId: 5, apiBookId: '   '};

            const [error, dto] = AddToBookshelfDto.create(invalidObject);

            expect(error).toBe('apiBookId must not contain only blank spaces');
            expect(dto).toBeUndefined();
        });
    });

    describe('bookshelfType validation', () => {
        test('should return an error when bookshelfType is not a string', () => {
            const invalidObject: IAddToBookshelfDto = {
                bookshelfId: 5,
                apiBookId: 'apiBookId123',
                bookshelfType: 123 as unknown as string,
            };

            const [error, dto] = AddToBookshelfDto.create(invalidObject);

            expect(error).toBe('bookshelfType must be a string');
            expect(dto).toBeUndefined();
        });
    });
});

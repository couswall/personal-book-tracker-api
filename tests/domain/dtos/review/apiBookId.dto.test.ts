import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {ApiBookIdDto} from '@domain/dtos';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';

describe('ApiBookIdDto.create()', () => {
    test('should create the dto with a valid apiBookId', () => {
        const [error, dto] = ApiBookIdDto.create({apiBookId: 'abc123'});

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(ApiBookIdDto);
        expect(dto).toEqual({apiBookId: 'abc123'});
    });

    test('should return an error when apiBookId is missing', () => {
        expect(ApiBookIdDto.create({})).toEqual([
            VALIDATION_MESSAGES.required('apiBookId'),
        ]);
    });

    test('should return an error when apiBookId is too long', () => {
        expect(ApiBookIdDto.create({apiBookId: 'a'.repeat(16)})).toEqual([
            VALIDATION_MESSAGES.maxLength('apiBookId', 15),
        ]);
    });

    test('should return an error when no object is sent', () => {
        expect(ApiBookIdDto.create()).toEqual([INVALID_OBJECT_ERROR]);
    });
});

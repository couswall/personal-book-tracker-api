import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {GetBookReviewsDto} from '@domain/dtos';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';

describe('GetBookReviewsDto.create()', () => {
    test('should create the dto with default pagination', () => {
        const [error, dto] = GetBookReviewsDto.create({apiBookId: 'abc123'});

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(GetBookReviewsDto);
        expect(dto).toEqual({apiBookId: 'abc123', page: 1, limit: 10});
    });

    test('should convert page and limit from the query string', () => {
        const [error, dto] = GetBookReviewsDto.create({
            apiBookId: 'abc123',
            page: '2',
            limit: '5',
        });

        expect(error).toBeUndefined();
        expect(dto).toEqual({apiBookId: 'abc123', page: 2, limit: 5});
    });

    test('should return an error when apiBookId is missing', () => {
        expect(GetBookReviewsDto.create({})).toEqual([
            VALIDATION_MESSAGES.required('apiBookId'),
        ]);
    });

    test('should return an error when apiBookId is too long', () => {
        expect(GetBookReviewsDto.create({apiBookId: 'a'.repeat(16)})).toEqual([
            VALIDATION_MESSAGES.maxLength('apiBookId', 15),
        ]);
    });

    test('should return the pagination error', () => {
        expect(GetBookReviewsDto.create({apiBookId: 'abc123', limit: '51'})).toEqual([
            VALIDATION_MESSAGES.intInRange('limit', 1, 50),
        ]);
    });

    test('should return an error when no object is sent', () => {
        expect(GetBookReviewsDto.create()).toEqual([INVALID_OBJECT_ERROR]);
    });
});

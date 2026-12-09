import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {REVIEW_SORTS} from '@domain/constants/review.constants';
import {GetBookReviewsDto} from '@domain/dtos';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';

describe('GetBookReviewsDto.create()', () => {
    const defaults = {
        apiBookId: 'abc123',
        page: 1,
        limit: 10,
        rating: null,
        sort: 'newest',
    };

    test('should create the dto with default pagination, no rating filter and newest first', () => {
        const [error, dto] = GetBookReviewsDto.create({apiBookId: 'abc123'});

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(GetBookReviewsDto);
        expect(dto).toEqual(defaults);
    });

    test('should convert page and limit from the query string', () => {
        const [error, dto] = GetBookReviewsDto.create({
            apiBookId: 'abc123',
            page: '2',
            limit: '5',
        });

        expect(error).toBeUndefined();
        expect(dto).toEqual({...defaults, page: 2, limit: 5});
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

    test.each(['1', '2', '3', '4', '5'])(
        'should accept the rating filter %p',
        (rating) => {
            const [error, dto] = GetBookReviewsDto.create({apiBookId: 'abc123', rating});

            expect(error).toBeUndefined();
            expect(dto?.rating).toBe(Number(rating));
        }
    );

    test.each(['0', '6', '7', '4.5', '', '-1'])(
        'should reject the rating filter %p',
        (rating) => {
            expect(GetBookReviewsDto.create({apiBookId: 'abc123', rating})).toEqual([
                VALIDATION_MESSAGES.intInRange('rating', 1, 5),
            ]);
        }
    );

    test.each(['abc', ['4', '5']])(
        'should reject the non-numeric rating %p',
        (rating) => {
            expect(GetBookReviewsDto.create({apiBookId: 'abc123', rating})).toEqual([
                VALIDATION_MESSAGES.number('rating'),
            ]);
        }
    );

    test.each(REVIEW_SORTS)('should accept the sort %p', (sort) => {
        const [error, dto] = GetBookReviewsDto.create({apiBookId: 'abc123', sort});

        expect(error).toBeUndefined();
        expect(dto?.sort).toBe(sort);
    });

    test.each(['foo', 'NEWEST', '', ['newest', 'oldest']])(
        'should reject the sort %p',
        (sort) => {
            expect(GetBookReviewsDto.create({apiBookId: 'abc123', sort})).toEqual([
                VALIDATION_MESSAGES.oneOf('sort', REVIEW_SORTS),
            ]);
        }
    );

    test('should accept a rating filter and a sort together', () => {
        const [error, dto] = GetBookReviewsDto.create({
            apiBookId: 'abc123',
            rating: '4',
            sort: 'most_liked',
        });

        expect(error).toBeUndefined();
        expect(dto).toEqual({...defaults, rating: 4, sort: 'most_liked'});
    });
});

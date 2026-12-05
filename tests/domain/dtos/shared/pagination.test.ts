import {parsePagination, VALIDATION_MESSAGES} from '@domain/dtos/shared';

describe('parsePagination()', () => {
    const MAX_PAGE = Number.MAX_SAFE_INTEGER;
    const LIMIT_OUT_OF_RANGE = VALIDATION_MESSAGES.intInRange('limit', 1, 50);
    const PAGE_OUT_OF_RANGE = VALIDATION_MESSAGES.intInRange('page', 1, MAX_PAGE);

    test('should use page 1 and limit 10 when nothing is sent', () => {
        expect(parsePagination({})).toEqual([undefined, {page: 1, limit: 10}]);
    });

    test('should convert query strings to numbers', () => {
        expect(parsePagination({page: '3', limit: '25'})).toEqual([
            undefined,
            {page: 3, limit: 25},
        ]);
    });

    test('should accept the maximum limit of 50', () => {
        expect(parsePagination({limit: '50'})).toEqual([undefined, {page: 1, limit: 50}]);
    });

    test.each([
        ['0', PAGE_OUT_OF_RANGE],
        ['-1', PAGE_OUT_OF_RANGE],
        ['1.5', PAGE_OUT_OF_RANGE],
        ['', PAGE_OUT_OF_RANGE],
        ['abc', VALIDATION_MESSAGES.number('page')],
        [['1', '2'], VALIDATION_MESSAGES.number('page')],
    ])('should reject page %p', (page, message) => {
        expect(parsePagination({page})).toEqual([message]);
    });

    test.each([
        ['0', LIMIT_OUT_OF_RANGE],
        ['51', LIMIT_OUT_OF_RANGE],
        ['abc', VALIDATION_MESSAGES.number('limit')],
    ])('should reject limit %p', (limit, message) => {
        expect(parsePagination({limit})).toEqual([message]);
    });
});

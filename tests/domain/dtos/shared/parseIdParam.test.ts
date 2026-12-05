import {parseIdParam, VALIDATION_MESSAGES as MSG} from '@domain/dtos/shared';

describe('parseIdParam()', () => {
    test.each([
        ['1', 1],
        ['42', 42],
        ['007', 7],
        ['2147483647', 2147483647],
        [5, 5],
    ])('should accept %j as %s', (value, expected) => {
        expect(parseIdParam('id', value)).toEqual([undefined, expected]);
    });

    test.each([undefined, null])('should require a value (%s)', (value) => {
        expect(parseIdParam('id', value)).toEqual([MSG.required('id')]);
    });

    test.each([
        '0',
        '-3',
        '1.5',
        '2147483648',
        '99999999999',
        '',
        '   ',
        ' 7 ',
        '0x10',
        '1e3',
        'abc',
        0,
        -1,
        2.5,
        NaN,
        Infinity,
        true,
        [],
        ['5'],
        {},
    ])('should reject %j', (value) => {
        expect(parseIdParam('id', value)).toEqual([MSG.id('id')]);
    });
});

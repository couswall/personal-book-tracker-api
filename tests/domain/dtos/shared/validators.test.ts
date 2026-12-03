import {
    optional,
    parseIntInRange,
    parseNullableString,
    parseNumber,
    parseNumericParam,
    parseString,
    parseStringArray,
    VALIDATION_MESSAGES as MSG,
} from '@domain/dtos/shared';

describe('shared dto validators', () => {
    describe('parseString()', () => {
        test('should return the trimmed string', () => {
            expect(parseString('title', '  Dune  ')).toEqual([undefined, 'Dune']);
        });

        test.each([undefined, null, '', 0, false])(
            'should require a value (%s)',
            (value) => {
                expect(parseString('title', value)).toEqual([MSG.required('title')]);
            }
        );

        test.each([5, true, [], {}])('should reject the non-string %s', (value) => {
            expect(parseString('title', value)).toEqual(['title must be a string']);
        });

        test('should reject a blank string unless allowBlank is set', () => {
            expect(parseString('title', '   ')).toEqual([
                'title must not contain only blank spaces',
            ]);
            expect(parseString('title', '   ', {allowBlank: true})).toEqual([
                undefined,
                '',
            ]);
        });

        test('should check min and max on the trimmed text', () => {
            expect(parseString('title', ' a ', {min: 2})).toEqual([
                'title must contain at least 2 characters long',
            ]);
            expect(parseString('title', ' abcd ', {max: 3})).toEqual([
                'title must contain at most 3 characters long',
            ]);
            expect(parseString('title', ' abc ', {min: 3, max: 3})).toEqual([
                undefined,
                'abc',
            ]);
        });

        test('should use the singular label when min is 1', () => {
            expect(parseString('title', '  ', {min: 1, allowBlank: true})).toEqual([
                'title must contain at least 1 character long',
            ]);
        });
    });

    describe('parseNullableString()', () => {
        test('should keep null as null', () => {
            expect(parseNullableString('subtitle', null)).toEqual([undefined, null]);
        });

        test('should return the trimmed string', () => {
            expect(parseNullableString('subtitle', ' Part I ')).toEqual([
                undefined,
                'Part I',
            ]);
        });

        test.each([undefined, 5, true, []])('should reject %s', (value) => {
            expect(parseNullableString('subtitle', value)).toEqual([
                'subtitle must be a string or null',
            ]);
        });

        test.each(['', '   '])('should treat "%s" as blank, not missing', (value) => {
            expect(parseNullableString('subtitle', value)).toEqual([
                'subtitle must not contain only blank spaces',
            ]);
        });

        test('should check min and max', () => {
            expect(parseNullableString('subtitle', 'ab', {min: 3})).toEqual([
                'subtitle must contain at least 3 characters long',
            ]);
            expect(parseNullableString('subtitle', 'abcd', {max: 3})).toEqual([
                'subtitle must contain at most 3 characters long',
            ]);
        });
    });

    describe('parseStringArray()', () => {
        test.each([[['a', 'b']], [[]]])('should accept %j', (value) => {
            expect(parseStringArray('authors', value)).toEqual([undefined, value]);
        });

        test.each([undefined, null, '', 0])('should require a value (%s)', (value) => {
            expect(parseStringArray('authors', value)).toEqual(['authors is required']);
        });

        test.each(['a', 5, true, {}])('should reject the non-array %s', (value) => {
            expect(parseStringArray('authors', value)).toEqual([
                'authors must be an array',
            ]);
        });

        test('should reject an array with non-strings', () => {
            expect(parseStringArray('authors', ['a', 1])).toEqual([
                'authors must be an array of strings',
            ]);
        });
    });

    describe('parseNumber()', () => {
        test.each([0, 5, -2.5, Infinity])('should accept the number %s', (value) => {
            expect(parseNumber('value', value)).toEqual([undefined, value]);
        });

        test.each([undefined, null])('should require a value (%s)', (value) => {
            expect(parseNumber('value', value)).toEqual(['value is required']);
        });

        test.each(['5', '', NaN, true, [], {}])('should reject %s', (value) => {
            expect(parseNumber('value', value)).toEqual(['value must be a number']);
        });
    });

    describe('parseNumericParam()', () => {
        test.each([
            [5, 5],
            ['5', 5],
            [' 7 ', 7],
            ['2.5', 2.5],
            ['-3', -3],
        ])('should convert %j to %s', (value, expected) => {
            expect(parseNumericParam('id', value)).toEqual([undefined, expected]);
        });

        test.each([undefined, null])('should require a value (%s)', (value) => {
            expect(parseNumericParam('id', value)).toEqual(['id is required']);
        });

        test.each(['abc', NaN, true, false, [], [5], {}])('should reject %j', (value) => {
            expect(parseNumericParam('id', value)).toEqual(['id must be a number']);
        });

        test.each([
            ['', 0],
            ['   ', 0],
            ['0x5', 5],
            ['1e3', 1000],
        ])('documents that %j is accepted as %s', (value, expected) => {
            expect(parseNumericParam('id', value)).toEqual([undefined, expected]);
        });
    });

    describe('parseIntInRange()', () => {
        test.each([1, 5, 10])('should accept %s inside 1..10', (value) => {
            expect(parseIntInRange('goal', value, 1, 10)).toEqual([undefined, value]);
        });

        test.each([0, 11, 5.5, -1])(
            'should reject %s outside 1..10 or not whole',
            (value) => {
                expect(parseIntInRange('goal', value, 1, 10)).toEqual([
                    'goal must be a whole number between 1 and 10',
                ]);
            }
        );

        test('should be strict about the type', () => {
            expect(parseIntInRange('goal', '5', 1, 10)).toEqual([
                'goal must be a number',
            ]);
            expect(parseIntInRange('goal', undefined, 1, 10)).toEqual([
                'goal is required',
            ]);
        });
    });

    describe('optional()', () => {
        const parsePage = (value: unknown) => parseNumericParam('page', value);

        test('should skip the parser when the value is undefined', () => {
            const parser = jest.fn(parsePage);

            expect(optional(undefined, parser)).toEqual([undefined, undefined]);
            expect(parser).not.toHaveBeenCalled();
        });

        test('should run the parser otherwise, null included', () => {
            expect(optional('2', parsePage)).toEqual([undefined, 2]);
            expect(optional(null, parsePage)).toEqual(['page is required']);
            expect(optional('x', parsePage)).toEqual(['page must be a number']);
        });
    });
});

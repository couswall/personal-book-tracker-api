import {parseOneOf, VALIDATION_MESSAGES} from '@domain/dtos/shared';

describe('parseOneOf()', () => {
    const options = ['red', 'green'];
    const parse = (value: unknown) => parseOneOf('color', value, options);
    const NOT_ONE_OF = VALIDATION_MESSAGES.oneOf('color', options);

    test.each(options)('should accept %p', (value) => {
        expect(parse(value)).toEqual([undefined, value]);
    });

    test.each(['blue', 'RED', '', undefined, null, 1, ['red']])(
        'should reject %p',
        (value) => {
            expect(parse(value)).toEqual([NOT_ONE_OF]);
        }
    );

    test('should list the options in the message', () => {
        expect(NOT_ONE_OF).toBe('color must be one of: red, green');
    });
});

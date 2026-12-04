import {parseNumberInSteps, VALIDATION_MESSAGES} from '@domain/dtos/shared';

describe('parseNumberInSteps()', () => {
    const parse = (value: unknown) => parseNumberInSteps('rating', value, 1, 5, 0.5);
    const OUT_OF_STEPS = VALIDATION_MESSAGES.numberInSteps('rating', 1, 5, 0.5);

    test.each([1, 1.5, 3, 4.5, 5])('should accept %p', (value) => {
        expect(parse(value)).toEqual([undefined, value]);
    });

    test.each([0.5, 0, 5.5, 6, -1])(
        'should reject the out-of-range value %p',
        (value) => {
            expect(parse(value)).toEqual([OUT_OF_STEPS]);
        }
    );

    test.each([4.3, 2.25, 4.51])(
        'should reject %p because it is not a 0.5 step',
        (value) => {
            expect(parse(value)).toEqual([OUT_OF_STEPS]);
        }
    );

    test.each(['4.5', true, [4]])('should reject the non-number %p', (value) => {
        expect(parse(value)).toEqual([VALIDATION_MESSAGES.number('rating')]);
    });

    test('should reject Infinity', () => {
        expect(parse(Infinity)).toEqual([OUT_OF_STEPS]);
    });

    test('should report a missing value as required', () => {
        expect(parse(undefined)).toEqual([VALIDATION_MESSAGES.required('rating')]);
    });
});

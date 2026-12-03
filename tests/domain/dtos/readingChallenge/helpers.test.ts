import {READING_CHALLENGE_DTO_ERRORS} from '@domain/constants/readingChallenge.constants';
import {
    parseEditableYear,
    parseGoal,
    parseYear,
} from '@domain/dtos/readingChallenge/helpers';

describe('readingChallenge dto helpers', () => {
    const {YEAR, GOAL} = READING_CHALLENGE_DTO_ERRORS;
    const now = new Date('2026-09-24T12:00:00Z');

    describe('parseYear() from a URL param', () => {
        test.each([2026, '2026', '7000', 1999, 9999])(
            'should accept the year %j',
            (year) => {
                expect(parseYear(year, 'param')).toEqual([undefined, Number(year)]);
            }
        );

        test.each([undefined, ''])('should require a year (%s)', (year) => {
            expect(parseYear(year, 'param')).toEqual([YEAR.REQUIRED]);
        });

        test.each(['abc', 2026.5, 999, 10000, -2026])(
            'should reject the invalid year %s',
            (year) => {
                expect(parseYear(year, 'param')).toEqual([YEAR.INVALID]);
            }
        );
    });

    describe('parseYear() from the request body', () => {
        test('should accept a real number', () => {
            expect(parseYear(2026, 'body')).toEqual([undefined, 2026]);
        });

        test.each(['2026', true, [2026]])('should reject the non-number %j', (year) => {
            expect(parseYear(year, 'body')).toEqual(['year must be a number']);
        });

        test('should still require a year for an empty string', () => {
            expect(parseYear('', 'body')).toEqual([YEAR.REQUIRED]);
        });

        test.each([2026.5, 999, 10000])('should reject the out-of-range %s', (year) => {
            expect(parseYear(year, 'body')).toEqual([YEAR.INVALID]);
        });
    });

    describe('parseEditableYear()', () => {
        test('should accept the current year', () => {
            expect(parseEditableYear(2026, now, 'body')).toEqual([undefined, 2026]);
        });

        test('should accept next year from a URL param', () => {
            expect(parseEditableYear('2027', now, 'param')).toEqual([undefined, 2027]);
        });

        test('should reject next year as a string in the body', () => {
            expect(parseEditableYear('2027', now, 'body')).toEqual([
                'year must be a number',
            ]);
        });

        test.each([2025, 2028])('should reject the year %s', (year) => {
            expect(parseEditableYear(year, now, 'body')).toEqual([YEAR.NOT_EDITABLE]);
        });

        test('should return format errors before range errors', () => {
            expect(parseEditableYear('abc', now, 'param')).toEqual([YEAR.INVALID]);
        });
    });

    describe('parseGoal() (always from the request body)', () => {
        test.each([1, 20, 1000])('should accept the goal %s', (goal) => {
            expect(parseGoal(goal)).toEqual([undefined, goal]);
        });

        test.each([undefined, ''])('should require a goal (%s)', (goal) => {
            expect(parseGoal(goal)).toEqual([GOAL.REQUIRED]);
        });

        test.each(['52', 'twenty', true, [52]])(
            'should reject the non-number %j',
            (goal) => {
                expect(parseGoal(goal)).toEqual(['goal must be a number']);
            }
        );

        test.each([0, -5, 1001, 12.5])('should reject the goal %s', (goal) => {
            expect(parseGoal(goal)).toEqual([GOAL.INVALID]);
        });
    });
});

import {
    READING_CHALLENGE_DTO_ERRORS,
    READING_CHALLENGE_GOAL,
    READING_CHALLENGE_YEAR,
} from '@domain/constants/readingChallenge.constants';
import {
    parseIntInRange,
    parseNumber,
    parseNumericParam,
    ParseResult,
} from '@domain/dtos/shared';

const {YEAR, GOAL} = READING_CHALLENGE_DTO_ERRORS;

/** 'body' accepts only real numbers; 'param' converts numeric strings. */
export type NumberSource = 'body' | 'param';

interface WholeNumberRule {
    field: string;
    range: {MIN: number; MAX: number};
    errors: {REQUIRED: string; INVALID: string};
}

const toNumber = (field: string, value: unknown, source: NumberSource) =>
    source === 'body' ? parseNumber(field, value) : parseNumericParam(field, value);

// A body type error uses "must be a number": the range message would mislead for "4".
const parseWholeNumber = (
    value: unknown,
    {field, range, errors}: WholeNumberRule,
    source: NumberSource
): ParseResult<number> => {
    if (value === undefined || value === null || value === '') return [errors.REQUIRED];

    const [numberError, parsed] = toNumber(field, value, source);
    if (numberError) return [source === 'body' ? numberError : errors.INVALID];

    const [rangeError, inRange] = parseIntInRange(field, parsed, range.MIN, range.MAX);
    if (rangeError) return [errors.INVALID];

    return [undefined, inRange];
};

export const parseYear = (year: unknown, source: NumberSource): ParseResult<number> =>
    parseWholeNumber(
        year,
        {field: 'year', range: READING_CHALLENGE_YEAR, errors: YEAR},
        source
    );

/**
 * Challenges can only be set for the current or the next year (UTC).
 * Past challenges are kept as read-only history.
 */
export const parseEditableYear = (
    year: unknown,
    now: Date,
    source: NumberSource
): ParseResult<number> => {
    const [error, parsedYear] = parseYear(year, source);
    if (error || parsedYear === undefined) return [error];

    const currentYear = now.getUTCFullYear();
    if (parsedYear !== currentYear && parsedYear !== currentYear + 1)
        return [YEAR.NOT_EDITABLE];

    return [undefined, parsedYear];
};

export const parseGoal = (goal: unknown): ParseResult<number> =>
    parseWholeNumber(
        goal,
        {field: 'goal', range: READING_CHALLENGE_GOAL, errors: GOAL},
        'body'
    );

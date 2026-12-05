import {VALIDATION_MESSAGES} from '@domain/dtos/shared/messages';
import {ParseResult, SteppedRange} from '@domain/dtos/shared/types';

const isMissing = (value: unknown): value is null | undefined =>
    value === undefined || value === null;

/** For JSON body values: strings are rejected. */
export const parseNumber = (field: string, value: unknown): ParseResult<number> => {
    if (isMissing(value)) return [VALIDATION_MESSAGES.required(field)];
    if (typeof value !== 'number' || Number.isNaN(value))
        return [VALIDATION_MESSAGES.number(field)];
    return [undefined, value];
};

/** For URL params and query values, which are always strings. */
export const parseNumericParam = (field: string, value: unknown): ParseResult<number> => {
    if (isMissing(value)) return [VALIDATION_MESSAGES.required(field)];
    if (Array.isArray(value) || typeof value === 'boolean')
        return [VALIDATION_MESSAGES.number(field)];

    const parsed = Number(value);
    if (Number.isNaN(parsed)) return [VALIDATION_MESSAGES.number(field)];
    return [undefined, parsed];
};

export const MAX_DB_INT = 2_147_483_647;

const toIdCandidate = (value: unknown): number => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
    return NaN;
};

/** For URL id params: a positive whole number that fits a Postgres int. */
export const parseIdParam = (field: string, value: unknown): ParseResult<number> => {
    if (isMissing(value)) return [VALIDATION_MESSAGES.required(field)];

    const id = toIdCandidate(value);
    const isValid = Number.isInteger(id) && id > 0 && id <= MAX_DB_INT;
    if (!isValid) return [VALIDATION_MESSAGES.id(field)];
    return [undefined, id];
};

export const parseIntInRange = (
    field: string,
    value: unknown,
    min: number,
    max: number
): ParseResult<number> => {
    const [error, parsed] = parseNumber(field, value);
    if (error || parsed === undefined) return [error];

    const isInRange = Number.isInteger(parsed) && parsed >= min && parsed <= max;
    if (!isInRange) return [VALIDATION_MESSAGES.intInRange(field, min, max)];
    return [undefined, parsed];
};

export const parseNumberInSteps = (
    field: string,
    value: unknown,
    range: SteppedRange
): ParseResult<number> => {
    const [error, parsed] = parseNumber(field, value);
    if (error || parsed === undefined) return [error];

    const isValid =
        parsed >= range.MIN &&
        parsed <= range.MAX &&
        Number.isInteger(parsed / range.STEP);
    if (!isValid) return [VALIDATION_MESSAGES.numberInSteps(field, range)];
    return [undefined, parsed];
};

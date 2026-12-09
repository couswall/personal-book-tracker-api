import {VALIDATION_MESSAGES} from '@domain/dtos/shared/messages';
import {ParseResult, StringOptions} from '@domain/dtos/shared/types';

const isStringArray = (value: unknown): value is string[] =>
    Array.isArray(value) && value.every((item) => typeof item === 'string');

const checkTrimmedText = (
    field: string,
    trimmed: string,
    {min, max, allowBlank = false}: StringOptions
): string | undefined => {
    if (!allowBlank && trimmed.length === 0) return VALIDATION_MESSAGES.blank(field);
    if (min !== undefined && trimmed.length < min)
        return VALIDATION_MESSAGES.minLength(field, min);
    if (max !== undefined && trimmed.length > max)
        return VALIDATION_MESSAGES.maxLength(field, max);
    return undefined;
};

// Any falsy value counts as missing, so 0 and false get "is required".
export const parseString = (
    field: string,
    value: unknown,
    options: StringOptions = {}
): ParseResult<string> => {
    if (!value) return [VALIDATION_MESSAGES.required(field)];
    if (typeof value !== 'string') return [VALIDATION_MESSAGES.string(field)];

    const trimmed = value.trim();
    const error = checkTrimmedText(field, trimmed, options);
    if (error) return [error];
    return [undefined, trimmed];
};

export const parseNullableString = (
    field: string,
    value: unknown,
    options: StringOptions = {}
): ParseResult<string | null> => {
    if (value === null) return [undefined, null];
    if (typeof value !== 'string') return [VALIDATION_MESSAGES.stringOrNull(field)];

    const trimmed = value.trim();
    const error = checkTrimmedText(field, trimmed, options);
    if (error) return [error];
    return [undefined, trimmed];
};

export const parseStringArray = (
    field: string,
    value: unknown
): ParseResult<string[]> => {
    if (!value) return [VALIDATION_MESSAGES.required(field)];
    if (!Array.isArray(value)) return [VALIDATION_MESSAGES.array(field)];
    if (!isStringArray(value)) return [VALIDATION_MESSAGES.stringArray(field)];
    return [undefined, value];
};

export const parseOneOf = <T extends string>(
    field: string,
    value: unknown,
    options: readonly T[]
): ParseResult<T> => {
    const match = options.find((option) => option === value);
    if (match === undefined) return [VALIDATION_MESSAGES.oneOf(field, options)];
    return [undefined, match];
};

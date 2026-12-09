import {SteppedRange} from '@domain/dtos/shared/types';

// Clients and tests compare these texts: change them only on purpose.
export const VALIDATION_MESSAGES = {
    required: (field: string): string => `${field} is required`,
    string: (field: string): string => `${field} must be a string`,
    stringOrNull: (field: string): string => `${field} must be a string or null`,
    blank: (field: string): string => `${field} must not contain only blank spaces`,
    minLength: (field: string, min: number): string => {
        const label = min === 1 ? 'character' : 'characters';
        return `${field} must contain at least ${min} ${label} long`;
    },
    maxLength: (field: string, max: number): string =>
        `${field} must contain at most ${max} characters long`,
    array: (field: string): string => `${field} must be an array`,
    stringArray: (field: string): string => `${field} must be an array of strings`,
    number: (field: string): string => `${field} must be a number`,
    id: (field: string): string => `${field} must be a positive whole number`,
    intInRange: (field: string, min: number, max: number): string =>
        `${field} must be a whole number between ${min} and ${max}`,
    numberInSteps: (field: string, range: SteppedRange): string =>
        `${field} must be between ${range.MIN} and ${range.MAX} in steps of ${range.STEP}`,
    oneOf: (field: string, options: readonly string[]): string =>
        `${field} must be one of: ${options.join(', ')}`,
};

export type ParseResult<T> = [string?, T?];

export type Parser<T> = (value: unknown) => ParseResult<T>;

export interface StringOptions {
    min?: number;
    max?: number;
    allowBlank?: boolean;
}

export interface SteppedRange {
    MIN: number;
    MAX: number;
    STEP: number;
}

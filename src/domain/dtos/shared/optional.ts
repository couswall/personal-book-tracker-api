import {ParseResult, Parser} from '@domain/dtos/shared/types';

// Only undefined is skipped: in a PATCH, null may mean "clear this field".
export const optional = <T>(value: unknown, parser: Parser<T>): ParseResult<T> => {
    if (value === undefined) return [undefined, undefined];
    return parser(value);
};

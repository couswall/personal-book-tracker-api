import {PAGINATION} from '@domain/constants/pagination.constants';
import {parseIntInRange, parseNumericParam} from '@domain/dtos/shared/number.validators';
import {ParseResult} from '@domain/dtos/shared/types';
import {IPagination, IPaginationQuery} from '@domain/interfaces/pagination.interfaces';

const parseQueryInt = (
    field: string,
    value: unknown,
    defaultValue: number,
    max: number
): ParseResult<number> => {
    if (value === undefined) return [undefined, defaultValue];

    const [error, parsed] = parseNumericParam(field, value);
    if (error) return [error];

    return parseIntInRange(field, parsed, 1, max);
};

export const parsePagination = ({
    page,
    limit,
}: IPaginationQuery): ParseResult<IPagination> => {
    const {DEFAULT_PAGE, DEFAULT_LIMIT, MAX_LIMIT} = PAGINATION;

    const [pageError, parsedPage = DEFAULT_PAGE] = parseQueryInt(
        'page',
        page,
        DEFAULT_PAGE,
        Number.MAX_SAFE_INTEGER
    );
    if (pageError) return [pageError];

    const [limitError, parsedLimit = DEFAULT_LIMIT] = parseQueryInt(
        'limit',
        limit,
        DEFAULT_LIMIT,
        MAX_LIMIT
    );
    if (limitError) return [limitError];

    return [undefined, {page: parsedPage, limit: parsedLimit}];
};

export interface IPagination {
    page: number;
    limit: number;
}

export interface IPaginationQuery {
    page?: unknown;
    limit?: unknown;
}

export interface IPaginatedResult<T> extends IPagination {
    total: number;
    items: T[];
}

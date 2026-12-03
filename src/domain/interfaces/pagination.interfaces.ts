export interface IPagination {
    page: number;
    limit: number;
}

export interface IPaginatedResult<T> extends IPagination {
    total: number;
    items: T[];
}

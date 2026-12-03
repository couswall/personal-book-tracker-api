export interface ICreateReviewDto {
    apiBookId?: string;
    rating?: unknown;
    review?: string | null;
}

export interface IUpdateReviewDto {
    id?: number | string;
    rating?: unknown;
    review?: string | null;
}

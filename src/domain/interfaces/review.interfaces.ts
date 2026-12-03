export interface ICreateReviewDto {
    apiBookId?: unknown;
    rating?: unknown;
    review?: unknown;
}

export interface IUpdateReviewDto {
    id?: unknown;
    rating?: unknown;
    review?: unknown;
}

export interface IReviewFromObject {
    id: number;
    bookId: number;
    userId: number;
    rating: number;
    review: string | null;
    createdAt: Date;
    updatedAt: Date;
}

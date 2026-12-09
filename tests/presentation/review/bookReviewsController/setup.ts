import {createMockRequest, createMockResponse} from '@tests/setup';
import {Request, Response} from 'express';
import {ReviewDatasourceImpl} from '@infrastructure/datasources/review/review.datasource.impl';
import {ReviewRepositoryImpl} from '@infrastructure/repositories/review.repository.impl';
import {BookReviewsController} from '@presentation/review/bookReviews.controller';
import {reviewObject} from '@tests/fixtures';

export const AUTH_USER_ID = reviewObject.userId;

interface IBookReviewsControllerSetup {
    controller: BookReviewsController;
    mockRequest: Partial<Request>;
    mockResponse: Partial<Response>;
}

export const createBookReviewsControllerSetup = (): IBookReviewsControllerSetup => {
    const controller = new BookReviewsController(
        new ReviewRepositoryImpl(new ReviewDatasourceImpl())
    );
    const mockRequest = createMockRequest();
    const mockResponse = createMockResponse();
    mockResponse.locals = {userId: AUTH_USER_ID};

    return {controller, mockRequest, mockResponse};
};

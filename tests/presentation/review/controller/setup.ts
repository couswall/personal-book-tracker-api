import {createMockRequest, createMockResponse, getMockHttpAdapter} from '@tests/setup';
import {Request, Response} from 'express';
import {HttpClient} from '@config/interfaces';
import {BookDatasourceImpl} from '@infrastructure/datasources/book/book.datasource.impl';
import {ReviewDatasourceImpl} from '@infrastructure/datasources/review/review.datasource.impl';
import {BookRepositoryImpl} from '@infrastructure/repositories/book.repository.impl';
import {ReviewRepositoryImpl} from '@infrastructure/repositories/review.repository.impl';
import {ReviewController} from '@presentation/review/controller';
import {reviewObject} from '@tests/fixtures';

export const AUTH_USER_ID = reviewObject.userId;

interface IReviewControllerSetup {
    controller: ReviewController;
    mockHttpAdapter: jest.Mocked<HttpClient>;
    mockRequest: Partial<Request>;
    mockResponse: Partial<Response>;
}

export const createReviewControllerSetup = (): IReviewControllerSetup => {
    const mockHttpAdapter = getMockHttpAdapter();
    const controller = new ReviewController(
        new ReviewRepositoryImpl(new ReviewDatasourceImpl()),
        new BookRepositoryImpl(new BookDatasourceImpl(mockHttpAdapter))
    );
    const mockRequest = createMockRequest();
    const mockResponse = createMockResponse();
    mockResponse.locals = {userId: AUTH_USER_ID};

    return {controller, mockHttpAdapter, mockRequest, mockResponse};
};

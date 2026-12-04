import {createMockRequest, createMockResponse} from '@tests/setup';
import {Request, Response} from 'express';
import {ReviewCommentDatasourceImpl} from '@infrastructure/datasources/reviewComment/reviewComment.datasource.impl';
import {ReviewCommentRepositoryImpl} from '@infrastructure/repositories/reviewComment.repository.impl';
import {ReviewCommentController} from '@presentation/review/comment.controller';
import {reviewCommentObject} from '@tests/fixtures';

export const AUTH_USER_ID = reviewCommentObject.userId;
export const REVIEW_ID = reviewCommentObject.reviewId;
export const COMMENT_ID = reviewCommentObject.id;

interface ICommentControllerSetup {
    controller: ReviewCommentController;
    mockRequest: Partial<Request>;
    mockResponse: Partial<Response>;
}

export const createCommentControllerSetup = (): ICommentControllerSetup => {
    const controller = new ReviewCommentController(
        new ReviewCommentRepositoryImpl(new ReviewCommentDatasourceImpl())
    );
    const mockRequest = createMockRequest();
    const mockResponse = createMockResponse();
    mockResponse.locals = {userId: AUTH_USER_ID};

    return {controller, mockRequest, mockResponse};
};

import {prisma, prismaError} from '@tests/setup';
import {Request, Response} from 'express';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {
    reviewCommentEntity,
    reviewCommentListItem,
    reviewCommentObject,
} from '@tests/fixtures';
import {
    AUTH_USER_ID,
    COMMENT_ID,
    createCommentControllerSetup,
    REVIEW_ID,
} from '@tests/presentation/review/commentController/setup';

describe('ReviewCommentController update/delete tests', () => {
    const {controller, mockRequest, mockResponse} = createCommentControllerSetup();
    const run = (handler: (req: Request, res: Response) => void) =>
        new Promise<void>((resolve) => {
            handler(mockRequest as Request, mockResponse as Response);
            setImmediate(resolve);
        });
    const ownedComment = {
        id: COMMENT_ID,
        reviewId: REVIEW_ID,
        userId: AUTH_USER_ID,
        review: {book: {deletedAt: null}},
    };
    const notFoundBody = {
        success: false,
        error: {message: ERROR_MESSAGES.REVIEW_COMMENT.NOT_FOUND},
    };

    beforeEach(() => {
        jest.clearAllMocks();
        mockResponse.locals = {userId: AUTH_USER_ID};
        mockRequest.params = {id: String(REVIEW_ID), commentId: String(COMMENT_ID)};
        mockRequest.body = {};
    });

    describe('updateComment()', () => {
        test('should return 200 and the edited comment', async () => {
            mockRequest.body = {content: 'Edited'};
            (prisma.reviewComment.update as jest.Mock).mockResolvedValue({
                ...reviewCommentListItem,
                content: 'Edited',
            });

            await run(controller.updateComment);

            expect(prisma.reviewComment.update).toHaveBeenCalledWith({
                where: ownedComment,
                data: {content: 'Edited'},
                select: expect.any(Object),
            });
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                message: 'Comment updated successfully',
                data: {comment: {...reviewCommentListItem, content: 'Edited'}},
            });
        });

        test('should return 400 when the commentId param is not a number', async () => {
            mockRequest.params = {id: String(REVIEW_ID), commentId: 'abc'};
            mockRequest.body = {content: 'Edited'};

            await run(controller.updateComment);

            expect(prisma.reviewComment.update).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: false,
                error: {message: 'commentId must be a positive whole number'},
            });
        });

        test('should return 404 when the comment is missing or not the user’s', async () => {
            mockRequest.body = {content: 'Edited'};
            (prisma.reviewComment.update as jest.Mock).mockRejectedValue(
                prismaError('P2025')
            );

            await run(controller.updateComment);

            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith(notFoundBody);
        });
    });

    describe('deleteComment()', () => {
        test('should return 200 and the deleted comment', async () => {
            (prisma.reviewComment.delete as jest.Mock).mockResolvedValue(
                reviewCommentObject
            );

            await run(controller.deleteComment);

            expect(prisma.reviewComment.delete).toHaveBeenCalledWith({
                where: ownedComment,
            });
            expect(mockResponse.status).toHaveBeenCalledWith(200);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                message: 'Comment deleted successfully',
                data: {comment: reviewCommentEntity},
            });
        });

        test('should return 404 when the comment is missing or not the user’s', async () => {
            (prisma.reviewComment.delete as jest.Mock).mockRejectedValue(
                prismaError('P2025')
            );

            await run(controller.deleteComment);

            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith(notFoundBody);
        });

        test('should return 401 when there is no authenticated user', async () => {
            mockResponse.locals = {};

            await run(controller.deleteComment);

            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(prisma.reviewComment.delete).not.toHaveBeenCalled();
        });
    });
});

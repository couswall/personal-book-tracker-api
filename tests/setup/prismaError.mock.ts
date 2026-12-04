import {Prisma} from '@/generated/prisma';

export const prismaError = (code: string) =>
    new Prisma.PrismaClientKnownRequestError('Prisma error', {
        code,
        clientVersion: '0.0.0',
    });

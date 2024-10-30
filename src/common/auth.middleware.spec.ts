import { HttpStatus } from '@nestjs/common';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { Request, Response, NextFunction } from 'express';
import { UserSession } from 'src/models/session';
import { AuthMiddleware } from './forward.middleware';


const mockAxios = new MockAdapter(axios);

describe('AuthMiddleware', () => {
    let authMiddleware: AuthMiddleware;
    let req: Partial<Request & { user?: UserSession }>;
    let res: Partial<Response>;
    let next: NextFunction;
    const mockSessionData = {
        session_email: 'dev-s1@bookiekit.net',
        session_is_active: 'true',
        session_currency: 'HKD',
        session_roles: 'sub_account',
        session_domain_name: 'bookiekit.net',
        session_permissions: 'canSetTakeRisk,canViewBetStatus',
        session_id: 'g7IY',
        session_name: 'dev-s1-bookiekit-net',
        session_parent_id: 'YYjY',
        session_language: '',
    };

    beforeAll(() => {
        authMiddleware = new AuthMiddleware();
    });

    beforeEach(() => {
        req = {
            headers: {},
            method: 'GET',
            url: '/test',
            body: {},
        };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
            end: jest.fn(),
        };
        next = jest.fn();
        process.env.AUTH_REDIS_SERVICE_URL = 'http://mock-redis-service-url';
    });

    afterEach(() => {
        mockAxios.reset();
    });

    it('should set req.user and call next if validation is successful', async () => {

        mockAxios.onPost(`${process.env.AUTH_REDIS_SERVICE_URL}/validate`).reply(200, mockSessionData);

        await authMiddleware.use(req as Request, res as Response, next);

        expect(req.user).toEqual(mockSessionData);
        expect(next).toHaveBeenCalled();
    });

    it('should return 401 if validation service responds with 401', async () => {
        mockAxios.onPost(`${process.env.AUTH_REDIS_SERVICE_URL}/validate`).reply(HttpStatus.UNAUTHORIZED);

        await authMiddleware.use(req as Request, res as Response, next);

        expect(res.status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
        expect(res.json).toHaveBeenCalledWith({ message: 'Unauthorized access' });
        expect(next).not.toHaveBeenCalled();
    });

    it('should return 500 if AUTH_REDIS_SERVICE_URL is not set', async () => {
        delete process.env.AUTH_REDIS_SERVICE_URL;

        await authMiddleware.use(req as Request, res as Response, next);

        expect(res.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
        expect(res.end).toHaveBeenCalled();
        expect(next).not.toHaveBeenCalled();
    });

    it('should return 500 if an unexpected error occurs', async () => {
        mockAxios.onPost(`${process.env.AUTH_REDIS_SERVICE_URL}/validate`).networkError();

        await authMiddleware.use(req as Request, res as Response, next);
        expect(res.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
        expect(res.json).toHaveBeenCalledWith({ message: 'Something went wrong' });
        expect(next).not.toHaveBeenCalled();
    }, 10000);

    it('should handle API timeout and return 500', async () => {
        mockAxios.onPost(`${process.env.AUTH_REDIS_SERVICE_URL}/validate`).timeout();

        await authMiddleware.use(req as Request, res as Response, next);

        expect(res.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
        expect(res.json).toHaveBeenCalledWith({ message: 'Something went wrong' });
        expect(next).not.toHaveBeenCalled();
    }, 10000);
    it('should retry after initial timeout and succeed on retry', async () => {
        // First call times out, second call succeeds
        mockAxios
            .onPost(`${process.env.AUTH_REDIS_SERVICE_URL}/validate`)
            .timeoutOnce()
            .onPost(`${process.env.AUTH_REDIS_SERVICE_URL}/validate`)
            .reply(200, mockSessionData);

        await authMiddleware.use(req as Request, res as Response, next);

        // Expect the request to succeed after retry
        expect(req.user).toEqual(mockSessionData);
        expect(next).toHaveBeenCalled();
    });

    it('should retry and return session data on a successful final attempt', async () => {
        mockAxios
            .onPost(`${process.env.AUTH_REDIS_SERVICE_URL}/validate`)
            .networkError()
            .onPost(`${process.env.AUTH_REDIS_SERVICE_URL}/validate`)
            .reply(200, mockSessionData);

        await authMiddleware.use(req as Request, res as Response, next);

        // Assert that next() was called upon a successful response
        expect(next).toHaveBeenCalled();
        expect(req.user).toEqual(mockSessionData); // Check that req.user is set with the session data
    });
});

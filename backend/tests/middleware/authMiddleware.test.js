const { protect } = require('../../middleware/authMiddleware');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');

jest.mock('jsonwebtoken');
jest.mock('../../models/User');

describe('Auth Middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
    process.env.JWT_SECRET = 'testsecret';
  });

  it('should call next if token is valid and user exists', async () => {
    const userId = 'user123';
    const token = 'validtoken';
    req.headers.authorization = `Bearer ${token}`;

    jwt.verify.mockReturnValue({ id: userId });
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({ _id: userId, name: 'Test User' })
    });

    await protect(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toBeDefined();
    expect(req.user._id).toBe(userId);
  });

  it('should return 401 if no authorization header', async () => {
    await protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: expect.stringContaining('falta el token')
    }));
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 401 if token is invalid', async () => {
    req.headers.authorization = 'Bearer invalid';
    jwt.verify.mockImplementation(() => { throw new Error('Invalid token'); });

    await protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Token no válido o expirado'
    }));
  });
});

const userService = require('../../services/userService');
const dbHandler = require('../setup');
const User = require('../../models/User');

beforeAll(async () => {
  jest.setTimeout(60000);
  await dbHandler.connect();
  process.env.JWT_SECRET = 'testsecret';
});

afterEach(async () => {
  await dbHandler.clearDatabase();
});

afterAll(async () => {
  await dbHandler.closeDatabase();
});

describe('User Service', () => {
  it('should register a new user successfully', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      username: 'testuser'
    };

    const result = await userService.registerService(userData);

    expect(result).toHaveProperty('token');
    expect(result.email).toBe(userData.email);
    expect(result.username).toBe(userData.username);
    
    const userInDb = await User.findOne({ email: userData.email });
    expect(userInDb).toBeTruthy();
    expect(userInDb.name).toBe(userData.name);
  });

  it('should not register a user with an existing email', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      username: 'testuser'
    };

    await userService.registerService(userData);

    await expect(userService.registerService(userData))
      .rejects.toThrow('El email ya está registrado');
  });

  it('should login successfully with correct credentials', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      username: 'testuser'
    };

    await userService.registerService(userData);

    const result = await userService.loginService(userData.email, userData.password);

    expect(result).toHaveProperty('token');
    expect(result.email).toBe(userData.email);
  });

  it('should throw error for incorrect password', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      username: 'testuser'
    };

    await userService.registerService(userData);

    await expect(userService.loginService(userData.email, 'wrongpassword'))
      .rejects.toThrow('Email o contraseña incorrectos');
  });
});

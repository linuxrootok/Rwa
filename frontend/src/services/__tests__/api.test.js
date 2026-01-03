import { userService } from '../api';

// Mock axios
jest.mock('axios', () => {
  const mockAxiosInstance = {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };

  return {
    create: jest.fn(() => mockAxiosInstance),
    default: mockAxiosInstance,
  };
});

describe('API Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  describe('userService', () => {
    test('getAllUsers fetches all users', async () => {
      const mockUsers = [{ id: 1, name: 'Test User' }];
      const axios = require('axios');
      const mockInstance = axios.create();
      mockInstance.get.mockResolvedValue({ data: mockUsers });

      const result = await userService.getAllUsers();
      expect(result).toEqual(mockUsers);
    });

    test('searchUsers fetches users with query parameters', async () => {
      const mockResponse = {
        content: [{ id: 1, name: 'Test User' }],
        page: 0,
        size: 10,
        totalElements: 1,
        totalPages: 1,
      };

      const axios = require('axios');
      const mockInstance = axios.create();
      mockInstance.get.mockResolvedValue({ data: mockResponse });

      const result = await userService.searchUsers('test', 0, 10, 'name', 'asc');
      
      expect(mockInstance.get).toHaveBeenCalled();
      expect(result).toEqual(mockResponse);
    });
  });
});


const errorSchema = {
  type: 'object',
  required: ['message'],
  properties: {
    message: { type: 'string', example: 'Validation failed' },
    details: { nullable: true }
  }
}

const errorResponse = function createErrorResponse(description: string) {
  return {
    description,
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/Error' }
      }
    }
  }
}

const gpuProperties = {
  brand: { type: 'string', maxLength: 50, example: 'NVIDIA' },
  model: { type: 'string', maxLength: 100, example: 'GeForce RTX 5070' },
  memoryGb: { type: 'integer', minimum: 1, maximum: 128, example: 12 },
  price: { type: 'number', minimum: 0, example: 329990 },
  stock: { type: 'integer', minimum: 0, example: 5 },
  description: {
    type: ['string', 'null'],
    maxLength: 1000,
    example: 'GDDR7 graphics card'
  }
}

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'GPU Stock API',
    version: '1.0.0',
    description:
      'REST API for graphics card inventory with JWT authentication and role-based access.'
  },
  servers: [{ url: '/', description: 'Current server' }],
  tags: [
    { name: 'System' },
    { name: 'Authentication' },
    { name: 'Profile' },
    { name: 'Graphics cards' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      Role: {
        type: 'string',
        enum: ['admin', 'customer']
      },
      User: {
        type: 'object',
        required: ['id', 'name', 'email', 'role', 'createdAt'],
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'Aruzhan' },
          email: { type: 'string', format: 'email', example: 'aruzhan@example.com' },
          role: { $ref: '#/components/schemas/Role' },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      RegisterInput: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 100, example: 'Aruzhan' },
          email: { type: 'string', format: 'email', example: 'aruzhan@example.com' },
          password: {
            type: 'string',
            format: 'password',
            minLength: 8,
            maxLength: 72,
            example: 'Password123!'
          },
          role: {
            $ref: '#/components/schemas/Role',
            default: 'customer',
            description: 'Public registration only permits the customer role.'
          }
        }
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'aruzhan@example.com' },
          password: { type: 'string', format: 'password', example: 'Password123!' }
        }
      },
      AuthResponse: {
        type: 'object',
        required: ['token', 'user'],
        properties: {
          token: { type: 'string', description: 'JWT access token' },
          user: { $ref: '#/components/schemas/User' }
        }
      },
      GpuInput: {
        type: 'object',
        required: ['brand', 'model', 'memoryGb', 'price', 'stock'],
        properties: gpuProperties
      },
      GpuUpdateInput: {
        type: 'object',
        minProperties: 1,
        properties: gpuProperties
      },
      Gpu: {
        allOf: [
          { $ref: '#/components/schemas/GpuInput' },
          {
            type: 'object',
            required: ['id', 'createdAt', 'updatedAt'],
            properties: {
              id: { type: 'string', format: 'uuid' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' }
            }
          }
        ]
      },
      Error: errorSchema
    }
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['System'],
        summary: 'Check service health',
        responses: {
          200: {
            description: 'Service is running',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { status: { type: 'string', example: 'ok' } }
                }
              }
            }
          }
        }
      }
    },
    '/api/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a customer',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/RegisterInput' } }
          }
        },
        responses: {
          201: {
            description: 'User registered',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    user: { $ref: '#/components/schemas/User' }
                  }
                }
              }
            }
          },
          400: errorResponse('Validation failed, email is used, or admin role was requested')
        }
      }
    },
    '/api/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Authenticate and receive JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/LoginInput' } }
          }
        },
        responses: {
          200: {
            description: 'Authentication successful',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } }
            }
          },
          400: errorResponse('Validation failed'),
          401: errorResponse('Invalid email or password')
        }
      }
    },
    '/api/profile': {
      get: {
        tags: ['Profile'],
        summary: 'Get current user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Current user',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/User' } }
            }
          },
          401: errorResponse('JWT is missing or invalid'),
          404: errorResponse('User was not found')
        }
      }
    },
    '/api/gpus': {
      get: {
        tags: ['Graphics cards'],
        summary: 'List graphics cards',
        responses: {
          200: {
            description: 'Graphics card list',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    items: { type: 'array', items: { $ref: '#/components/schemas/Gpu' } },
                    count: { type: 'integer' }
                  }
                }
              }
            }
          }
        }
      },
      post: {
        tags: ['Graphics cards'],
        summary: 'Create a graphics card',
        description: 'Admin role is required.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/GpuInput' } }
          }
        },
        responses: {
          201: {
            description: 'Graphics card created',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Gpu' } }
            }
          },
          400: errorResponse('Validation failed'),
          401: errorResponse('JWT is missing or invalid'),
          403: errorResponse('Admin role is required')
        }
      }
    },
    '/api/gpus/{id}': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' }
        }
      ],
      get: {
        tags: ['Graphics cards'],
        summary: 'Get a graphics card',
        responses: {
          200: {
            description: 'Graphics card',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Gpu' } }
            }
          },
          400: errorResponse('Invalid identifier'),
          404: errorResponse('Graphics card was not found')
        }
      },
      put: {
        tags: ['Graphics cards'],
        summary: 'Update a graphics card',
        description: 'Admin role is required.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/GpuUpdateInput' } }
          }
        },
        responses: {
          200: {
            description: 'Graphics card updated',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Gpu' } }
            }
          },
          400: errorResponse('Validation failed'),
          401: errorResponse('JWT is missing or invalid'),
          403: errorResponse('Admin role is required'),
          404: errorResponse('Graphics card was not found')
        }
      },
      delete: {
        tags: ['Graphics cards'],
        summary: 'Delete a graphics card',
        description: 'Admin role is required.',
        security: [{ bearerAuth: [] }],
        responses: {
          204: { description: 'Graphics card deleted' },
          400: errorResponse('Invalid identifier'),
          401: errorResponse('JWT is missing or invalid'),
          403: errorResponse('Admin role is required'),
          404: errorResponse('Graphics card was not found')
        }
      }
    }
  }
}

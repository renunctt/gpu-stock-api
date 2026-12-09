import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { createToken } from '../src/lib/jwt.js'

describe('access control', function accessControlSuite() {
  it('serves the OpenAPI document', async function openApiDocument() {
    const response = await request(app).get('/api/docs.json')

    expect(response.status).toBe(200)
    expect(response.body.openapi).toBe('3.1.0')
    expect(response.body.paths['/api/login']).toBeDefined()
  })

  it('rejects profile request without a token', async function profileWithoutToken() {
    const response = await request(app).get('/api/profile')

    expect(response.status).toBe(401)
  })

  it('rejects invalid JWT', async function invalidToken() {
    const response = await request(app)
      .get('/api/profile')
      .set('Authorization', 'Bearer invalid-token')

    expect(response.status).toBe(401)
  })

  it('forbids customer from creating a graphics card', async function customerCannotCreate() {
    const token = createToken({
      userId: 'ebcd778f-2205-4fd7-a2e5-26c9200953b4',
      email: 'customer@example.com',
      role: 'customer'
    })
    const response = await request(app)
      .post('/api/gpus')
      .set('Authorization', `Bearer ${token}`)
      .send({
        brand: 'NVIDIA',
        model: 'RTX 5070',
        memoryGb: 12,
        price: 329990,
        stock: 5
      })

    expect(response.status).toBe(403)
  })
})

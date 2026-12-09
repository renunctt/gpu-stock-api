const output = document.querySelector('#output')
let token = localStorage.getItem('token') ?? ''

function show(data) {
  output.textContent = JSON.stringify(data, null, 2)
}

async function send(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers }

  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(path, { ...options, headers })
  const data = await response.json()
  show({ status: response.status, data })
  return { response, data }
}

async function register(event) {
  event.preventDefault()
  const values = Object.fromEntries(new FormData(event.currentTarget))
  await send('/api/register', {
    method: 'POST',
    body: JSON.stringify({ ...values, role: 'customer' })
  })
}

async function login(event) {
  event.preventDefault()
  const values = Object.fromEntries(new FormData(event.currentTarget))
  const result = await send('/api/login', {
    method: 'POST',
    body: JSON.stringify(values)
  })

  if (result.response.ok) {
    token = result.data.token
    localStorage.setItem('token', token)
  }
}

async function getProfile() {
  await send('/api/profile')
}

async function listGpus() {
  await send('/api/gpus')
}

document.querySelector('#register-form').addEventListener('submit', register)
document.querySelector('#login-form').addEventListener('submit', login)
document.querySelector('#profile-button').addEventListener('click', getProfile)
document.querySelector('#gpus-button').addEventListener('click', listGpus)

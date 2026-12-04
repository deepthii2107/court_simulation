const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { detail: text }
  }

  if (!response.ok) {
    const message =
      data?.detail ||
      data?.message ||
      `Request failed with status ${response.status}`
    const error = new Error(message)
    error.status = response.status
    throw error
  }

  return data
}

export function checkHealth() {
  return requestJson('/')
}

export function runCourtroomSimulation({ case_description, evidence }) {
  return requestJson('/courtroom/run', {
    method: 'POST',
    body: JSON.stringify({ case_description, evidence }),
  })
}

export function askConstitutionQuestion(question) {
  return requestJson('/ask', {
    method: 'POST',
    body: JSON.stringify({ question }),
  })
}

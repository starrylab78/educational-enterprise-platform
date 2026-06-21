import api from './api'

export const authService = {
  login:           d => api.post('/auth/login', d).then(r => r.data),
  registerStudent: d => api.post('/auth/register/student', d).then(r => r.data),
  registerTrainer: d => api.post('/auth/register/trainer', d).then(r => r.data),
  register:        d => api.post('/auth/register', d).then(r => r.data),
  refresh:         d => api.post('/auth/refresh', d).then(r => r.data),
  changePassword:  d => api.put('/auth/change-password', d).then(r => r.data),
  // Admin
  getPendingTrainers: () => api.get('/auth/trainers/pending').then(r => r.data),
  approveTrainer: (id, d) => api.patch(`/auth/trainers/${id}/approve`, d).then(r => r.data),
  setUserStatus:  (id, s) => api.patch(`/auth/users/${id}/status`, null, { params: { status: s } }).then(r => r.data),
}

export const userService = {
  getAll:       p  => api.get('/users', { params: p }).then(r => r.data),
  getById:      id => api.get(`/users/${id}`).then(r => r.data),
  getByRole:    r  => api.get(`/users/role/${r}`).then(r => r.data),
  getTrainers:  () => api.get('/users/trainers').then(r => r.data),
  getStudents:  () => api.get('/users/students').then(r => r.data),
  getEvaluators:() => api.get('/users/evaluators').then(r => r.data),
  create:    d     => api.post('/users', d).then(r => r.data),
  update:    (id,d)=> api.put(`/users/${id}`, d).then(r => r.data),
  delete:    id    => api.delete(`/users/${id}`).then(r => r.data),
  getStats:  ()    => api.get('/users/stats').then(r => r.data),
  bulkUpload: file => {
    const f = new FormData(); f.append('file', file)
    return api.post('/users/bulk-upload', f, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
  }
}

export const courseService = {
  getTechnologies:   ()      => api.get('/technologies').then(r => r.data),
  createTechnology:  d       => api.post('/technologies', d).then(r => r.data),
  updateTechnology: (id, d)  => api.put(`/technologies/${id}`, d).then(r => r.data),
  deleteTechnology:  id      => api.delete(`/technologies/${id}`).then(r => r.data),

  getCourses:         ()      => api.get('/courses').then(r => r.data),
  getCourseById:      id      => api.get(`/courses/${id}`).then(r => r.data),
  createCourse:       d       => api.post('/courses', d).then(r => r.data),
  updateCourse:      (id, d)  => api.put(`/courses/${id}`, d).then(r => r.data),
  deleteCourse:       id      => api.delete(`/courses/${id}`).then(r => r.data),

  getModules:         ()      => api.get('/modules').then(r => r.data),
  getModulesByCourse: id      => api.get(`/courses/${id}/modules`).then(r => r.data),
  createModule:       d       => api.post('/modules', d).then(r => r.data),
  updateModule:      (id, d)  => api.put(`/modules/${id}`, d).then(r => r.data),
  deleteModule:       id      => api.delete(`/modules/${id}`).then(r => r.data),
}

export const schedulingService = {
  getAll:            ()      => api.get('/schedules').then(r => r.data),
  getById:           id      => api.get(`/schedules/${id}`).then(r => r.data),
  create:            d       => api.post('/schedules', d).then(r => r.data),
  allocateSlot:     (id, d)  => api.put(`/schedules/slots/${id}/allocate`, d).then(r => r.data),
  clearSlot:         id      => api.delete(`/schedules/slots/${id}/allocate`).then(r => r.data),
  getTrainerSchedule: tid    => api.get(`/schedules/trainer/${tid}`).then(r => r.data),
}

export const evaluationService = {
  getAll:   ()      => api.get('/evaluations').then(r => r.data),
  getById:  id      => api.get(`/evaluations/${id}`).then(r => r.data),
  create:   d       => api.post('/evaluations', d).then(r => r.data),
  update:  (id, d)  => api.put(`/evaluations/${id}`, d).then(r => r.data),
  delete:   id      => api.delete(`/evaluations/${id}`).then(r => r.data),

  getRounds:          eid      => api.get(`/evaluations/${eid}/rounds`).then(r => r.data),
  getEvaluatorRounds: eid      => api.get(`/rounds/evaluator/${eid}`).then(r => r.data),
  createRound:        d        => api.post('/rounds', d).then(r => r.data),
  assignEvaluator:   (rid, eid, name) =>
    api.patch(`/rounds/${rid}/assign-evaluator`, null, { params: { evaluatorId: eid, evaluatorName: name } }).then(r => r.data),

  getScores:            roundId => api.get(`/rounds/${roundId}/scores`).then(r => r.data),
  getParticipantScores: pid     => api.get(`/scores/participant/${pid}`).then(r => r.data),
  submitScore:         (rid, d) => api.post(`/rounds/${rid}/scores`, d).then(r => r.data),
}

export const enrollmentService = {
  getAll:       ()       => api.get('/enrollments').then(r => r.data),
  getByStudent: id       => api.get(`/enrollments/student/${id}`).then(r => r.data),
  getByCourse:  id       => api.get(`/enrollments/course/${id}`).then(r => r.data),
  enroll:       d        => api.post('/enrollments', d).then(r => r.data),
  bulkEnroll:   d        => api.post('/enrollments/bulk', d).then(r => r.data),
  updateStatus: (id, s)  => api.patch(`/enrollments/${id}/status`, null, { params: { status: s } }).then(r => r.data),
  delete:       id       => api.delete(`/enrollments/${id}`).then(r => r.data),
  getStats:     ()       => api.get('/enrollments/stats').then(r => r.data),
}

export const analyticsService = {
  getDashboard: () => api.get('/analytics/dashboard').then(r => r.data),
}

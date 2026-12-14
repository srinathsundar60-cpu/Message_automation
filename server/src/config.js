module.exports = {
  PORT: process.env.PORT || 5000,
  JWT_SECRET: process.env.JWT_SECRET || 'change-this-secret',
  EXAMS: ['IA1', 'IA2', 'IA3', 'Model'],
  MAX_MARK: 100,
  PASS_MARK: 50,
  DEFAULT_PASSWORD: 'Welcome@123',
  PHONE_REGEX: /^\+?\d{10,13}$/,
  DEFAULT_TEMPLATE: 'Dear {parent}, {student} ({regNo}) scored in {exam}: {marks}. - {proctor}, {department}',
};

// Converts rejected async route handlers into Express error middleware calls.
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

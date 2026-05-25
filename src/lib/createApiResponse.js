export function createApiResponse(data, message = "ok") {
  return {
    success: true,
    message,
    data
  };
}

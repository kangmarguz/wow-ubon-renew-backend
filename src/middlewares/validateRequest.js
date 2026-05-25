export function validateRequest(schema) {
  return (request, _response, next) => {
    const result = schema.safeParse({
      body: request.body,
      params: request.params,
      query: request.query
    });

    if (!result.success) {
      return next({
        statusCode: 400,
        message: result.error.issues.map((issue) => issue.message).join(", ")
      });
    }

    request.validated = result.data;
    return next();
  };
}

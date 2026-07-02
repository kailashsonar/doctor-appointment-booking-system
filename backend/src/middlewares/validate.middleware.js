import AppError from "../utils/AppError.js";

const formatIssues = (issues) =>
  issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
    file: req.file
  });

  if (!result.success) {
    
    console.log(")))))))))))))))))",result, "(((((((((((((((((((")
    return next(new AppError("Validation failed", 400, formatIssues(result.error.issues)));
  }

  req.validated = result.data;
  req.body = result.data.body ?? req.body;
  req.params = result.data.params ?? req.params;
  req.file = result.data.file ?? req.file;
  return next();
};

export default validate;

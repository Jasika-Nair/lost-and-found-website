function notFound(req, res) {
  res.status(404).json({ message: 'Endpoint not found' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;
  if (err.name === 'ValidationError') { status = 400; message = 'Please check the submitted values'; }
  else if (err.name === 'CastError') { status = 404; message = 'Record not found'; }
  else if (err.code === 11000) { status = 409; message = 'This record already exists'; }
  else if (err.type === 'entity.parse.failed') { status = 400; message = 'Invalid request body'; }
  if (status >= 500) {
    console.error(err);
    if (!err.status) message = 'Something went wrong on our side. Please try again.';
  }
  res.status(status).json({ message, errors: err.errors && status === 400 && err.name !== 'ValidationError' ? err.errors : undefined });
}

module.exports = { notFound, errorHandler };

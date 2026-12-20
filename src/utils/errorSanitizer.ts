/**
 * Sanitizes technical error messages, database exception strings, and network trace errors
 * into human-friendly, user-understandable messages.
 */
export function sanitizeErrorMessage(rawError: unknown): string {
  if (!rawError) {
    return 'An unexpected error occurred. Please try again.';
  }

  const message = typeof rawError === 'string'
    ? rawError
    : rawError instanceof Error
      ? rawError.message
      : String(rawError);

  const lowerMsg = message.toLowerCase();

  // Database / Connection errors
  if (lowerMsg.includes('postgres') || lowerMsg.includes('econndefused') || lowerMsg.includes('connection refused') || lowerMsg.includes('db error')) {
    return 'Unable to connect to the database. Please check your connection and try again in a few moments.';
  }

  // Syntax / SQL Query errors
  if (lowerMsg.includes('syntax error at or near') || lowerMsg.includes('inconsistent types deduced') || lowerMsg.includes('column does not exist')) {
    return 'A database query issue occurred while processing your request. Please contact support if this persists.';
  }

  // Unique constraint / Duplicate errors
  if (lowerMsg.includes('duplicate key value') || lowerMsg.includes('already exists') || lowerMsg.includes('unique constraint')) {
    return 'A record with this identifier already exists in the system.';
  }

  // Authentication / Authorization errors
  if (lowerMsg.includes('unauthorized') || lowerMsg.includes('jwt') || lowerMsg.includes('token expired') || lowerMsg.includes('invalid token')) {
    return 'Your session has expired or is invalid. Please log in again to continue.';
  }

  // Network / Fetch errors
  if (lowerMsg.includes('failed to fetch') || lowerMsg.includes('networkerror') || lowerMsg.includes('timeout')) {
    return 'Network connection lost or server request timed out. Please check your internet connection.';
  }

  // File / Upload errors
  if (lowerMsg.includes('received an empty file') || lowerMsg.includes('file too large') || lowerMsg.includes('invalid file format')) {
    return 'The uploaded file could not be processed. Please ensure it is a valid file under the size limit.';
  }

  // If the error message is already clean and user-friendly (under 120 chars, no technical trace words)
  if (message.length < 150 && !lowerMsg.includes('at ') && !lowerMsg.includes('err_') && !lowerMsg.includes('sql')) {
    return message;
  }

  return 'The system encountered an error executing this action. Please try again or contact system support.';
}

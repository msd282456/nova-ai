/**
 * Standardized API response helpers.
 * Usage:
 *   res.status(200).json(success(data))
 *   res.status(400).json(error('Validation failed', details))
 */
const success = (data = null, message = 'Success') => ({ success: true, message, data });
const error   = (message = 'An error occurred', details = null) => ({ success: false, message, ...(details && { details }) });

module.exports = { success, error };

const { getDb } = require('./utils/db');
const { corsHeaders, verifyPassword, generateToken, verifyToken, extractToken } = require('./utils/auth-helper');

exports.handler = async function (event, context) {
  // Handle CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: ''
    };
  }

  const sql = getDb();
  const action = (event.queryStringParameters && event.queryStringParameters.action) || 'login';

  try {
    // 1. Session Verification
    if (event.httpMethod === 'GET' || action === 'verify') {
      const token = extractToken(event);
      if (!token) {
        return {
          statusCode: 401,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'No token provided' })
        };
      }

      const decoded = verifyToken(token);
      if (!decoded) {
        return {
          statusCode: 401,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Invalid or expired token' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ valid: true, user: decoded })
      };
    }

    // 2. Admin Login
    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const email = (body.email || '').toLowerCase().trim();
      const password = body.password || '';

      if (!email || !password) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Email and password are required.' })
        };
      }

      // Query admin user from Neon PostgreSQL
      const users = await sql`
        SELECT id, email, password_hash, role 
        FROM admin_users 
        WHERE email = ${email}
        LIMIT 1;
      `;

      if (users.length === 0) {
        return {
          statusCode: 401,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Invalid email or password.' })
        };
      }

      const user = users[0];
      const isMatch = verifyPassword(password, user.password_hash);

      if (!isMatch) {
        return {
          statusCode: 401,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Invalid email or password.' })
        };
      }

      const tokenPayload = {
        id: user.id,
        email: user.email,
        role: user.role || 'admin'
      };

      const token = generateToken(tokenPayload);

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
          message: 'Login successful',
          token,
          user: tokenPayload
        })
      };
    }

    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: `Method ${event.httpMethod} not allowed` })
    };

  } catch (err) {
    console.error('Auth Error:', err);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Authentication server error', details: err.message })
    };
  }
};

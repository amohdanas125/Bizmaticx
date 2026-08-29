const { getDb } = require('./utils/db');
const { corsHeaders, verifyToken, extractToken } = require('./utils/auth-helper');

exports.handler = async function (event, context) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: ''
    };
  }

  const sql = getDb();
  const httpMethod = event.httpMethod;

  try {
    // ----------------------------------------------------
    // 1. GET: Fetch all showcase videos (Public)
    // ----------------------------------------------------
    if (httpMethod === 'GET') {
      const rows = await sql`
        SELECT 
          id,
          title,
          video_url,
          video_url AS "videoUrl",
          video_path,
          video_path AS "videoPath",
          display_order,
          display_order AS "displayOrder",
          created_at,
          created_at AS "createdAt",
          updated_at
        FROM showcase_videos
        ORDER BY display_order ASC, created_at DESC;
      `;

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify(rows)
      };
    }

    // ----------------------------------------------------
    // Require Authentication for POST, PUT, DELETE
    // ----------------------------------------------------
    const token = extractToken(event);
    const user = verifyToken(token);
    if (!user) {
      return {
        statusCode: 401,
        headers: corsHeaders,
        body: JSON.stringify({ error: 'Unauthorized: Valid Admin Token required.' })
      };
    }

    // ----------------------------------------------------
    // 2. POST: Add a new showcase video
    // ----------------------------------------------------
    if (httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const title = (body.title || '').trim();
      const videoUrl = (body.videoUrl || body.video_url || '').trim();
      const videoPath = body.videoPath || body.video_path || null;
      let displayOrder = parseInt(body.displayOrder || body.display_order, 10);

      if (!videoUrl) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Video URL is required.' })
        };
      }

      if (isNaN(displayOrder)) {
        const maxOrder = await sql`
          SELECT COALESCE(MAX(display_order), 0) + 1 AS next_order 
          FROM showcase_videos;
        `;
        displayOrder = maxOrder[0].next_order;
      }

      const inserted = await sql`
        INSERT INTO showcase_videos (
          title, video_url, video_path, display_order, created_at, updated_at
        ) VALUES (
          ${title || null}, ${videoUrl}, ${videoPath}, ${displayOrder}, now(), now()
        )
        RETURNING *;
      `;

      const row = inserted[0];
      return {
        statusCode: 201,
        headers: corsHeaders,
        body: JSON.stringify({
          ...row,
          videoUrl: row.video_url,
          displayOrder: row.display_order
        })
      };
    }

    // ----------------------------------------------------
    // 3. PUT: Update or Reorder showcase videos
    // ----------------------------------------------------
    if (httpMethod === 'PUT') {
      const body = JSON.parse(event.body || '{}');

      // Batch Reorder Support
      if (Array.isArray(body.reorderList)) {
        for (const item of body.reorderList) {
          if (item.id && typeof item.displayOrder === 'number') {
            await sql`
              UPDATE showcase_videos 
              SET display_order = ${item.displayOrder}, updated_at = now()
              WHERE id = ${item.id};
            `;
          }
        }

        return {
          statusCode: 200,
          headers: corsHeaders,
          body: JSON.stringify({ message: 'Showcase videos reordered successfully.' })
        };
      }

      // Single item update
      const id = body.id || (event.queryStringParameters && event.queryStringParameters.id);
      if (!id) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Showcase Video ID is required for update.' })
        };
      }

      const title = (body.title !== undefined) ? body.title : null;
      const videoUrl = (body.videoUrl || body.video_url || '').trim();
      const videoPath = body.videoPath || body.video_path || null;
      const displayOrder = parseInt(body.displayOrder || body.display_order, 10);

      const updated = await sql`
        UPDATE showcase_videos
        SET 
          title = ${title},
          video_url = COALESCE(NULLIF(${videoUrl}, ''), video_url),
          video_path = COALESCE(${videoPath}, video_path),
          display_order = COALESCE(${isNaN(displayOrder) ? null : displayOrder}, display_order),
          updated_at = now()
        WHERE id = ${id}
        RETURNING *;
      `;

      if (updated.length === 0) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Showcase video not found.' })
        };
      }

      const row = updated[0];
      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
          ...row,
          videoUrl: row.video_url,
          displayOrder: row.display_order
        })
      };
    }

    // ----------------------------------------------------
    // 4. DELETE: Remove showcase video
    // ----------------------------------------------------
    if (httpMethod === 'DELETE') {
      const body = JSON.parse(event.body || '{}');
      const id = body.id || (event.queryStringParameters && event.queryStringParameters.id);

      if (!id) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Showcase Video ID is required for deletion.' })
        };
      }

      const deleted = await sql`
        DELETE FROM showcase_videos
        WHERE id = ${id}
        RETURNING id;
      `;

      if (deleted.length === 0) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Showcase video not found.' })
        };
      }

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Showcase video deleted successfully', id })
      };
    }

    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: `Method ${httpMethod} not allowed.` })
    };

  } catch (err) {
    console.error('Showcase API Error:', err);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Database server error', details: err.message })
    };
  }
};

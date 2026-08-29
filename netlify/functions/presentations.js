const { getDb } = require('./utils/db');
const { corsHeaders, verifyToken, extractToken } = require('./utils/auth-helper');

function sanitizeSlides(raw) {
  if (!raw) return null;
  let arr = raw;
  if (typeof raw === 'string') {
    try { arr = JSON.parse(raw); } catch (e) { return null; }
  }
  if (!Array.isArray(arr)) return null;
  return arr.map((s, idx) => ({
    slideNumber: s.slideNumber || (idx + 1),
    type: s.type || 'content',
    title: String(s.title || '').slice(0, 300),
    subtitle: String(s.subtitle || '').slice(0, 300),
    client: String(s.client || '').slice(0, 200),
    bullets: Array.isArray(s.bullets) ? s.bullets.slice(0, 10).map(b => String(b).slice(0, 400)) : []
  }));
}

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
    // 1. GET: Fetch all presentations (Public)
    // ----------------------------------------------------
    if (httpMethod === 'GET') {
      const rows = await sql`
        SELECT 
          id,
          title,
          client_name,
          client_name AS client,
          description,
          embed_url,
          embed_url AS "embedUrl",
          embed_type,
          embed_type AS "embedType",
          pptx_url,
          pptx_url AS "pptxUrl",
          pptx_path,
          pptx_path AS "pptxPath",
          pdf_url,
          pdf_url AS "pdfUrl",
          pdf_path,
          pdf_path AS "pdfPath",
          thumbnail_url,
          thumbnail_url AS "thumbnailUrl",
          thumbnail_path,
          thumbnail_path AS "thumbnailPath",
          slides_data,
          slides_data AS "slidesData",
          page_count,
          page_count AS "pageCount",
          created_at,
          created_at AS "createdAt",
          updated_at
        FROM presentations
        ORDER BY created_at DESC;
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
    // 2. POST: Create a presentation
    // ----------------------------------------------------
    if (httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const title = (body.title || '').trim();
      const clientName = (body.clientName || body.client_name || body.client || '').trim();
      const description = (body.description || '').trim();
      const embedUrl = (body.embedUrl || body.embed_url || '').trim() || null;
      const embedType = (body.embedType || body.embed_type || 'google').trim() || 'google';
      const pptxUrl = (body.pptxUrl || body.pptx_url || '').trim() || embedUrl || null;
      const pptxPath = body.pptxPath || body.pptx_path || null;
      const pdfUrl = (body.pdfUrl || body.pdf_url || '').trim() || null;
      const pdfPath = body.pdfPath || body.pdf_path || null;
      const thumbnailUrl = (body.thumbnailUrl || body.thumbnail_url || '').trim() || null;
      const thumbnailPath = body.thumbnailPath || body.thumbnail_path || null;
      const cleanSlides = sanitizeSlides(body.slidesData || body.slides_data);
      const pageCount = parseInt(body.pageCount || body.page_count, 10) || null;

      if (!title) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Title is required.' })
        };
      }

      const inserted = await sql`
        INSERT INTO presentations (
          title, client_name, description, embed_url, embed_type, pptx_url, pptx_path, pdf_url, pdf_path,
          thumbnail_url, thumbnail_path, slides_data, page_count, created_at, updated_at
        ) VALUES (
          ${title}, ${clientName}, ${description}, ${embedUrl}, ${embedType}, ${pptxUrl}, ${pptxPath}, ${pdfUrl}, ${pdfPath},
          ${thumbnailUrl}, ${thumbnailPath}, ${cleanSlides ? JSON.stringify(cleanSlides) : null}, ${pageCount}, now(), now()
        )
        RETURNING *;
      `;

      const row = inserted[0];
      return {
        statusCode: 201,
        headers: corsHeaders,
        body: JSON.stringify({
          ...row,
          client: row.client_name,
          embedUrl: row.embed_url,
          embedType: row.embed_type,
          pptxUrl: row.pptx_url,
          pdfUrl: row.pdf_url,
          thumbnailUrl: row.thumbnail_url,
          slidesData: row.slides_data,
          pageCount: row.page_count
        })
      };
    }

    // ----------------------------------------------------
    // 3. PUT: Update a presentation
    // ----------------------------------------------------
    if (httpMethod === 'PUT') {
      const body = JSON.parse(event.body || '{}');
      const id = body.id || (event.queryStringParameters && event.queryStringParameters.id);
      
      if (!id) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Presentation ID is required for update.' })
        };
      }

      const title = (body.title || '').trim();
      const clientName = (body.clientName || body.client_name || body.client || '').trim();
      const description = (body.description || '').trim();
      const embedUrl = body.embedUrl !== undefined ? (body.embedUrl || '').trim() : (body.embed_url !== undefined ? (body.embed_url || '').trim() : undefined);
      const embedType = body.embedType || body.embed_type || undefined;
      const pptxUrl = (body.pptxUrl || body.pptx_url || '').trim();
      const pptxPath = body.pptxPath || body.pptx_path || null;
      const pdfUrl = (body.pdfUrl || body.pdf_url || '').trim() || null;
      const pdfPath = body.pdfPath || body.pdf_path || null;
      const thumbnailUrl = (body.thumbnailUrl || body.thumbnail_url || '').trim() || null;
      const thumbnailPath = body.thumbnailPath || body.thumbnail_path || null;
      const cleanSlides = body.slidesData !== undefined || body.slides_data !== undefined 
        ? sanitizeSlides(body.slidesData || body.slides_data) 
        : undefined;
      const pageCount = parseInt(body.pageCount || body.page_count, 10) || null;

      const updated = await sql`
        UPDATE presentations
        SET 
          title = COALESCE(NULLIF(${title}, ''), title),
          client_name = ${clientName},
          description = ${description},
          embed_url = COALESCE(${embedUrl}, embed_url),
          embed_type = COALESCE(${embedType}, embed_type),
          pptx_url = COALESCE(NULLIF(${pptxUrl}, ''), pptx_url),
          pptx_path = COALESCE(${pptxPath}, pptx_path),
          pdf_url = ${pdfUrl},
          pdf_path = ${pdfPath},
          thumbnail_url = COALESCE(${thumbnailUrl}, thumbnail_url),
          thumbnail_path = COALESCE(${thumbnailPath}, thumbnail_path),
          slides_data = COALESCE(${cleanSlides ? JSON.stringify(cleanSlides) : null}, slides_data),
          page_count = ${pageCount},
          updated_at = now()
        WHERE id = ${id}
        RETURNING *;
      `;

      if (updated.length === 0) {
        return {
          statusCode: 404,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Presentation not found.' })
        };
      }

      const row = updated[0];
      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
          ...row,
          client: row.client_name,
          embedUrl: row.embed_url,
          embedType: row.embed_type,
          pptxUrl: row.pptx_url,
          pdfUrl: row.pdf_url,
          thumbnailUrl: row.thumbnail_url,
          slidesData: row.slides_data,
          pageCount: row.page_count
        })
      };
    }

    // ----------------------------------------------------
    // 4. DELETE: Remove a presentation
    // ----------------------------------------------------
    if (httpMethod === 'DELETE') {
      const body = JSON.parse(event.body || '{}');
      const id = body.id || (event.queryStringParameters && event.queryStringParameters.id);

      if (!id) {
        return {
          statusCode: 400,
          headers: corsHeaders,
          body: JSON.stringify({ error: 'Presentation ID is required for deletion.' })
        };
      }

      await sql`DELETE FROM presentations WHERE id = ${id};`;

      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Presentation deleted successfully', id })
      };
    }

    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: `Method ${httpMethod} Not Allowed` })
    };

  } catch (err) {
    console.error('Presentations API Error:', err);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Internal Server Error', details: err.message })
    };
  }
};

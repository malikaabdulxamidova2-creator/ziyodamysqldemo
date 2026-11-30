import mysql from 'mysql2/promise';

async function getConnection() {
  return await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME || 'test',
    ssl: {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true
    }
  });
}

export async function handler(event) {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  let connection;
  try {
    connection = await getConnection();

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS thoughts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    if (event.httpMethod === 'GET') {
      const [rows] = await connection.execute(
        'SELECT id, content, created_at FROM thoughts ORDER BY id DESC LIMIT 100'
      );
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(rows)
      };
    }

    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const content = (body.content || '').trim();

      if (!content) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: "Fikr matni bo'sh bo'lishi mumkin emas" })
        };
      }

      await connection.execute(
        'INSERT INTO thoughts (content) VALUES (?)',
        [content]
      );

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({ message: 'Saqlandi' })
      };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method Not Allowed' })
    };
  } catch (error) {
    console.error('Database Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Server yoki baza xatoligi', details: error.message })
    };
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

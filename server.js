const express = require('express');
const oracledb = require('oracledb');
oracledb.initOracleClient({libDir: 'D:\\oracle\\instantclient\\instantclient-basic-windows.x64-23.26.1.0.0\\instantclient_23_0'});
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECTION,
};

async function getConn() {
  return await oracledb.getConnection(dbConfig);
}

app.get('/api/books', async (req, res) => {
  let conn;
  try {
    conn = await getConn();
    const result = await conn.execute(
      `SELECT BOOK_ID, TITLE, AUTHOR, GENRE, QUANTITY, AVAILABLE,
              TO_CHAR(ADDED_ON, 'DD-MON-YYYY') AS ADDED_ON
       FROM BOOKS ORDER BY BOOK_ID DESC`,
      [], { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    res.json(result.rows);
  } catch (err) {
    console.error('DB ERROR:', err.message);
    res.status(500).json({ error: 'Failed to fetch books' });
  } finally {
    if (conn) await conn.close();
  }
});

app.post('/api/books', async (req, res) => {
  const { title, author, genre, quantity } = req.body;
  if (!title || !author) return res.status(400).json({ error: 'Title and Author required' });
  let conn;
  try {
    conn = await getConn();
    await conn.execute(
      `INSERT INTO BOOKS VALUES (BOOKS_SEQ.NEXTVAL, :title, :author, :genre, :qty, :qty, SYSDATE)`,
      { title, author, genre: genre || 'General', qty: quantity || 1 },
      { autoCommit: true }
    );
    res.json({ message: 'Book added successfully!' });
  } catch (err) {
    console.error('DB ERROR:', err.message);
    res.status(500).json({ error: 'Failed to add book' });
  } finally {
    if (conn) await conn.close();
  }
});

app.delete('/api/books/:id', async (req, res) => {
  let conn;
  try {
    conn = await getConn();
    await conn.execute(
      `DELETE FROM BOOKS WHERE BOOK_ID = :id`,
      { id: req.params.id },
      { autoCommit: true }
    );
    res.json({ message: 'Book deleted successfully!' });
  } catch (err) {
    console.error('DB ERROR:', err.message);
    res.status(500).json({ error: 'Failed to delete book' });
  } finally {
    if (conn) await conn.close();
  }
});

app.get('/api/members', async (req, res) => {
  let conn;
  try {
    conn = await getConn();
    const result = await conn.execute(
      `SELECT MEMBER_ID, NAME, EMAIL, PHONE,
              TO_CHAR(JOINED_ON, 'DD-MON-YYYY') AS JOINED_ON
       FROM MEMBERS ORDER BY MEMBER_ID DESC`,
      [], { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    res.json(result.rows);
  } catch (err) {
    console.error('DB ERROR:', err.message);
    res.status(500).json({ error: 'Failed to fetch members' });
  } finally {
    if (conn) await conn.close();
  }
});

app.post('/api/members', async (req, res) => {
  const { name, email, phone } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Name and Email required' });
  let conn;
  try {
    conn = await getConn();
    await conn.execute(
      `INSERT INTO MEMBERS VALUES (MEMBERS_SEQ.NEXTVAL, :name, :email, :phone, SYSDATE)`,
      { name, email, phone: phone || null },
      { autoCommit: true }
    );
    res.json({ message: 'Member added successfully!' });
  } catch (err) {
    console.error('DB ERROR:', err.message);
    res.status(500).json({ error: 'Failed to add member' });
  } finally {
    if (conn) await conn.close();
  }
});

app.delete('/api/members/:id', async (req, res) => {
  let conn;
  try {
    conn = await getConn();
    await conn.execute(
      `DELETE FROM MEMBERS WHERE MEMBER_ID = :id`,
      { id: req.params.id },
      { autoCommit: true }
    );
    res.json({ message: 'Member deleted successfully!' });
  } catch (err) {
    console.error('DB ERROR:', err.message);
    res.status(500).json({ error: 'Failed to delete member' });
  } finally {
    if (conn) await conn.close();
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
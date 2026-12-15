const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is not set. Copy .env.example to .env.');

  mongoose.connection.on('error', (err) => console.error('[db] connection error:', err.message));
  mongoose.connection.on('disconnected', () => console.warn('[db] disconnected'));

  // If the URI has no database name (e.g. "...mongodb.net/"), Mongo defaults to "test".
  // Use DB_NAME, or "autocon_solutions", in that case.
  const uriHasDb = /^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(uri);
  const options = uriHasDb ? {} : { dbName: process.env.DB_NAME || 'autocon_solutions' };

  await mongoose.connect(uri, options);
  console.log(`[db] connected to ${mongoose.connection.host}/${mongoose.connection.name}`);
  return mongoose.connection;
}

module.exports = connectDB;

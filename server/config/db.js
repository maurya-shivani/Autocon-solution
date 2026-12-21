const mongoose = require('mongoose');

// One shared connection promise. On Vercel (serverless) the same instance can serve many
// requests, so later requests reuse the open connection instead of opening a new one.
let connecting = null;

mongoose.connection.on('error', (err) => console.error('[db] connection error:', err.message));
mongoose.connection.on('disconnected', () => console.warn('[db] disconnected'));

async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connecting) return connecting;

  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is not set. Copy .env.example to .env.');

  // If the URI has no database name (e.g. "...mongodb.net/"), Mongo defaults to "test".
  // Use DB_NAME, or "autocon_solutions", in that case.
  const uriHasDb = /^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(uri);
  const options = { serverSelectionTimeoutMS: 10000 };
  if (!uriHasDb) options.dbName = process.env.DB_NAME || 'autocon_solutions';

  connecting = mongoose
    .connect(uri, options)
    .then(() => {
      console.log(`[db] connected to ${mongoose.connection.host}/${mongoose.connection.name}`);
      return mongoose.connection;
    })
    .catch((err) => {
      connecting = null; // let the next request try again
      throw err;
    });
  return connecting;
}

module.exports = connectDB;

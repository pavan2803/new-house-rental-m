require('dotenv').config();
const mongoose = require('mongoose');

async function main(){
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/house-rental';
  console.log('Connecting to', uri);
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  const res = await mongoose.connection.collection('users').deleteMany({ email: /copilot/i });
  console.log('Deleted count:', res.deletedCount);
  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });

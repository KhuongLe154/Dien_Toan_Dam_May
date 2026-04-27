require('dotenv').config();
const mongoose = require('mongoose');

async function test() {
  console.log('Testing connection...');
  console.log('URI:', process.env.MONGODB_URI?.replace(/\/\/(.*)@/, '//***:***@'));
  
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected successfully!');
    console.log('Database:', mongoose.connection.name);
    await mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

test();
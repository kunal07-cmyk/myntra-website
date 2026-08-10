const mongoose = require('mongoose');

console.log('🔄 Testing MongoDB connection with NEW user...');

mongoose.connect('mongodb+srv://myntraadmin:myntra2024@myntraclone.mch2mhr.mongodb.net/myntra-clone?retryWrites=true&w=majority&appName=MyntraClone', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 30000
})
.then(() => {
  console.log('✅ Connected to MongoDB successfully!');
  mongoose.connection.close();
  process.exit(0);
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err.message);
  process.exit(1);
});
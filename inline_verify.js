
const mongoose = require('mongoose');
const MONGO_URI = "mongodb://127.0.0.1:27017/smartchef";

(async () => {
    try {
        await mongoose.connect(MONGO_URI);
        const R = mongoose.model('Recipe', new mongoose.Schema({}, { strict: false }));
        console.log('Approved:', await R.countDocuments({ status: 'approved' }));
        console.log('Pending:', await R.countDocuments({ status: 'pending' }));
        const one = await R.findOne({ status: 'approved' });
        if (one) console.log('Sample Approved:', one.title);
        await mongoose.disconnect();
    } catch (e) {
        console.error(e);
    }
})();

const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

async function checkBills() {
    try {
        await mongoose.connect(process.env.MONGODB_URL);
        console.log('Connected to DB');
        
        const Bill = mongoose.model('Bill', new mongoose.Schema({}, { strict: false }));
        const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));
        const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
        
        const bills = await Bill.find({}).limit(5);
        
        console.log('--- LATEST 5 BILLS ---');
        for (const b of bills) {
            const order = await Order.findById(b.order_id);
            const user = order ? await User.findById(order.user_id) : null;
            
            console.log(`Bill ID: ${b._id}`);
            console.log(`  Order ID: ${b.order_id} (Found: ${!!order})`);
            if (order) {
                console.log(`  User ID: ${order.user_id} (Found: ${!!user})`);
                if (user) {
                    console.log(`  User Phone: ${user.user_number}`);
                }
            }
        }
        
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkBills();

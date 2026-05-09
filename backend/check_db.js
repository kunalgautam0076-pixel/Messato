const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

async function checkOrders() {
    try {
        await mongoose.connect(process.env.MONGODB_URL);
        console.log('Connected to DB');
        
        const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));
        const orders = await Order.find({}).limit(10);
        
        console.log('--- LATEST 10 ORDERS ---');
        orders.forEach(o => {
            console.log(`ID: ${o._id}, Status: ${o.status}, PaymentStatus: ${o.payment_status}, Amount: ${o.total_amount}`);
        });
        
        const statuses = await Order.distinct('payment_status');
        console.log('Distinct Payment Statuses in DB:', statuses);
        
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkOrders();

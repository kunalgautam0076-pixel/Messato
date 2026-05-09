const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

async function checkOrderDeep() {
    try {
        await mongoose.connect(process.env.MONGODB_URL);
        const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));
        const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
        const Vendor = mongoose.model('Vendor', new mongoose.Schema({}, { strict: false }));
        
        const orderId = "69fcdfc35a9379e9c2aa616c";
        const order = await Order.findById(orderId);
        
        console.log(`Order: ${orderId}`);
        console.log(`  user_id in Order: ${order.user_id}`);
        console.log(`  vendor_id in Order: ${order.vendor_id}`);
        
        const u = await User.findById(order.user_id);
        const v = await Vendor.findById(order.user_id); // Check if user_id is actually a vendor
        const v2 = await Vendor.findById(order.vendor_id);
        
        console.log(`  Is user_id a User? ${!!u} (Phone: ${u?.user_number})`);
        console.log(`  Is user_id a Vendor? ${!!v} (Phone: ${v?.phone})`);
        console.log(`  Is vendor_id a Vendor? ${!!v2} (Phone: ${v2?.phone})`);
        
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkOrderDeep();

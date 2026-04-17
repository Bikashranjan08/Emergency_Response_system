require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Provider = require('./models/Provider');

const PMEC_LAT = 19.3616;
const PMEC_LNG = 84.8717;

// Generate random coordinates within ~5-10km of PMEC. 
const getRandomCoord = (base) => {
    return base + (Math.random() - 0.5) * 0.08; 
};

const providersData = [
    // POLICE
    { name: 'City Police Van 1', email: 'police1@test.com', type: 'POLICE' },
    { name: 'City Police Van 2', email: 'police2@test.com', type: 'POLICE' },
    { name: 'Highway Patrol', email: 'police3@test.com', type: 'POLICE' },
    { name: 'Sitalapalli Police', email: 'police4@test.com', type: 'POLICE' },
    { name: 'Ganjam Interceptor', email: 'police5@test.com', type: 'POLICE' },
    // AMBULANCE
    { name: 'City Hospital Amb 1', email: 'amb1@test.com', type: 'AMBULANCE' },
    { name: 'Red Cross Ambulance', email: 'amb2@test.com', type: 'AMBULANCE' },
    { name: 'Apollo Rescue', email: 'amb3@test.com', type: 'AMBULANCE' },
    { name: 'LifeCare Support', email: 'amb4@test.com', type: 'AMBULANCE' },
    { name: 'PMEC Campus Medic', email: 'amb5@test.com', type: 'AMBULANCE' },
    // FIRE
    { name: 'Brahmapur Fire Stn 1', email: 'fire1@test.com', type: 'FIRE' },
    { name: 'Brahmapur Fire Stn 2', email: 'fire2@test.com', type: 'FIRE' },
    { name: 'Industrial Fire Unit', email: 'fire3@test.com', type: 'FIRE' },
    { name: 'Quick Response Fire', email: 'fire4@test.com', type: 'FIRE' },
    { name: 'Sitalapalli Fire', email: 'fire5@test.com', type: 'FIRE' },
];

const seed = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/ers');
        console.log('DB Connected successfully.');
        
        let count = 0;
        for (const data of providersData) {
            // Check if user exists
            let user = await User.findOne({ email: data.email });
            if (!user) {
                user = await User.create({
                    name: data.name,
                    email: data.email,
                    password: 'password123',
                    phone: `98765432${count.toString().padStart(2, '0')}`,
                    role: 'PROVIDER'
                });
            }

            let provider = await Provider.findOne({ userId: user._id });
            if (!provider) {
                await Provider.create({
                    userId: user._id,
                    serviceType: data.type,
                    status: 'ONLINE',
                    lastKnownLocation: {
                        lat: getRandomCoord(PMEC_LAT),
                        lng: getRandomCoord(PMEC_LNG)
                    }
                });
                count++;
                console.log(`Created provider: ${data.name} (${data.type})`);
            } else {
                 console.log(`Provider ${data.name} already exists. Updating status to ONLINE and location to PMEC area.`);
                 provider.status = 'ONLINE';
                 provider.lastKnownLocation = {
                     lat: getRandomCoord(PMEC_LAT),
                     lng: getRandomCoord(PMEC_LNG)
                 };
                 await provider.save();
            }
        }
        console.log('Seeding Complete. All 15 Dummy Providers are now Active near PMEC/Berhampur area.');
        process.exit();
    } catch (err) {
        console.error('Error seeding DB:', err);
        process.exit(1);
    }
};

seed();

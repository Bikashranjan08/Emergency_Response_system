const mongoose = require('mongoose');
const User = require('./models/User');
const Provider = require('./models/Provider');

const PMEC_LAT = 19.3616;
const PMEC_LNG = 84.8717;

const getRandomCoord = (base) => base + (Math.random() - 0.5) * 0.08;

const providersData = [
    { name: 'City Police Van 1', email: 'police1@test.com', type: 'POLICE' },
    { name: 'City Police Van 2', email: 'police2@test.com', type: 'POLICE' },
    { name: 'Highway Patrol', email: 'police3@test.com', type: 'POLICE' },
    { name: 'Sitalapalli Police', email: 'police4@test.com', type: 'POLICE' },
    { name: 'Ganjam Interceptor', email: 'police5@test.com', type: 'POLICE' },
    { name: 'City Hospital Amb 1', email: 'amb1@test.com', type: 'AMBULANCE' },
    { name: 'Red Cross Ambulance', email: 'amb2@test.com', type: 'AMBULANCE' },
    { name: 'Apollo Rescue', email: 'amb3@test.com', type: 'AMBULANCE' },
    { name: 'LifeCare Support', email: 'amb4@test.com', type: 'AMBULANCE' },
    { name: 'PMEC Campus Medic', email: 'amb5@test.com', type: 'AMBULANCE' },
    { name: 'Brahmapur Fire Stn 1', email: 'fire1@test.com', type: 'FIRE' },
    { name: 'Brahmapur Fire Stn 2', email: 'fire2@test.com', type: 'FIRE' },
    { name: 'Industrial Fire Unit', email: 'fire3@test.com', type: 'FIRE' },
    { name: 'Quick Response Fire', email: 'fire4@test.com', type: 'FIRE' },
    { name: 'Sitalapalli Fire', email: 'fire5@test.com', type: 'FIRE' }
];

const seedDummyProviders = async () => {
    try {
        const count = await Provider.countDocuments();
        if (count > 0) {
            console.log('Dummy providers already exist. Skipping seed.');
            return;
        }

        console.log('Seeding 15 dummy active providers near Berhampur/PMEC...');
        let pCount = 0;

        for (const data of providersData) {
            let user = await User.findOne({ email: data.email });
            if (!user) {
                user = await User.create({
                    name: data.name,
                    email: data.email,
                    password: 'password123',
                    phone: `98765432${pCount.toString().padStart(2, '0')}`,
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
                pCount++;
            }
        }
        console.log(`Successfully seeded ${pCount} active dummy providers!`);
    } catch (err) {
        console.error('Error seeding data:', err.message);
    }
};

module.exports = seedDummyProviders;

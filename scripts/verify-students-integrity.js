const mongoose = require('mongoose');

const MONGODB_URI = "mongodb://127.0.0.1:27017/hostelhub";

async function checkStudents() {
    try {
        console.log("Checking Student Data...");
        await mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 5000
        });

        // This is a quick way to check if the Student model exists or just query the collection
        const studentCount = await mongoose.connection.db.collection('students').countDocuments();
        console.log(`✅ Found ${studentCount} student records in MongoDB.`);

        if (studentCount > 0) {
            const sample = await mongoose.connection.db.collection('students').find().limit(3).toArray();
            console.log("Sample Students:", sample.map(s => s.name));
        }

        await mongoose.connection.close();
    } catch (error) {
        console.error("❌ Failed to verify MongoDB data:", error.message);
    }
}

checkStudents();

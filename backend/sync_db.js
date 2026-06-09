const sequelize = require('./src/database/dbConnection');
const { Students, Teachers, Class, Subjects, Marks, GPA, Avarage, Fees, StudentFees, TermConfig, PaymentTransaction } = require('./src/model/Associations');

async function syncDb() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');
        
        // Sync models with database
        await sequelize.sync({ alter: true });
        console.log('All models were synchronized successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        process.exit(1);
    }
}

syncDb();

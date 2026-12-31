process.env.NODE_ENV = "test";
process.env.JWT_SECRET ||= "unit-test-secret";
process.env.MONGO_URI ||= "mongodb://127.0.0.1:27017/eventmanager_test";

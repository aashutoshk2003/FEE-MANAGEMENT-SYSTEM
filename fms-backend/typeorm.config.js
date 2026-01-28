const { databaseConfig } = require('./dist/src/config/database.config');

module.exports = {
  ...databaseConfig,
  entities: ['./dist/**/*.entity.js'],
  migrations: ['./dist/database/migrations/*.js'],
  cli: {
    entitiesDir: './dist/src',
    migrationsDir: './dist/database/migrations',
  },
};

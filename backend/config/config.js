require('dotenv').config();

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be configured before starting the backend.');
}

const common = {
  use_env_variable: 'DATABASE_URL',
  dialect: 'mysql',
  logging: false,
};

module.exports = {
  development: { ...common },
  test: { ...common },
  production: { ...common },
};

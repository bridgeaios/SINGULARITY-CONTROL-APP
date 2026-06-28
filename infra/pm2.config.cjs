module.exports = {
  apps: [
    {
      name: 'bridge-ai',
      script: 'npm',
      args: 'run start:governed',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};

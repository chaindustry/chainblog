// pm2 process file for the VPS: `pm2 start ecosystem.config.js`.
// Environment comes from .env.production.local (or the shell) on the server;
// nothing secret lives in this file.
module.exports = {
  apps: [
    {
      name: "chaindustry-blog",
      cwd: __dirname,
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3100",
      env: {
        NODE_ENV: "production",
        PORT: "3100",
      },
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "700M",
      time: true,
    },
  ],
};

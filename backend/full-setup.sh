#!/bin/bash
# Plasto - Full Stack Deployment Script (MongoDB & Backend)

# 1. MongoDB Setup (Custom Instance for Plasto)
echo "Setting up MongoDB Plasto Service..."

# Data Directory
sudo mkdir -p /var/lib/mongodb/Plasto
sudo chown -R mongodb:mongodb /var/lib/mongodb/Plasto
sudo chmod -R 755 /var/lib/mongodb/Plasto

# Configuration File
cat <<EOF | sudo tee /etc/mongod-Plasto.conf
storage:
  dbPath: /var/lib/mongodb/Plasto
  journal:
    enabled: true
systemLog:
  destination: file
  logAppend: true
  path: /var/log/mongodb/mongod-Plasto.log
net:
  port: 27017
  bindIp: 127.0.0.1
processManagement:
  timeZoneInfo: /usr/share/zoneinfo
EOF

# MongoDB Systemd Service
cat <<EOF | sudo tee /etc/systemd/system/mongod-Plasto.service
[Unit]
Description=MongoDB Database Server for Plasto
Documentation=https://docs.mongodb.org/manual
After=network-online.target
Wants=network-online.target

[Service]
User=mongodb
Group=mongodb
RuntimeDirectory=mongodb
EnvironmentFile=-/etc/default/mongod
ExecStart=/usr/bin/mongod --config /etc/mongod-Plasto.conf
PIDFile=/var/run/mongodb/mongod-Plasto.pid
LimitFSIZE=infinity
LimitCPU=infinity
LimitAS=infinity
LimitNOFILE=64000
LimitNPROC=64000
TasksMax=infinity
TasksAccounting=false
Restart=always

[Install]
WantedBy=multi-user.target
EOF

# 2. Backend Setup (Express App as Systemd Service)
echo "Setting up Plasto Backend Service..."

# Ensure we use absolute paths
PROJECT_PATH="/mnt/unidad_local/Proyectos/Web's/React - FullStack/Plasto/backend"
PNPM_PATH="/home/agustin/.config/nvm/versions/node/v20.20.1/bin/pnpm"
USER_NAME="agustin"

# Backend Systemd Service
cat <<EOF | sudo tee /etc/systemd/system/plasto-backend.service
[Unit]
Description=Plasto Backend (Express)
After=network.target mongod-Plasto.service

[Service]
User=$USER_NAME
WorkingDirectory=$PROJECT_PATH
Environment=NODE_ENV=production
ExecStart=$PNPM_PATH start
Restart=always

[Install]
WantedBy=multi-user.target
EOF

# 3. Finalize
echo "Reloading systemctl and starting services..."
sudo systemctl daemon-reload

# Start and Enable MongoDB
sudo systemctl enable mongod-Plasto
sudo systemctl start mongod-Plasto

# Start and Enable Backend
sudo systemctl enable plasto-backend
sudo systemctl start plasto-backend

echo "--------------------------------------------------------"
echo "Deployment Complete!"
echo "MongoDB: Running on port 27017 (Instance Plasto)"
echo "Backend: Running on port 3001"
echo "--------------------------------------------------------"
echo "Check status:"
echo "sudo systemctl status mongod-Plasto"
echo "sudo systemctl status plasto-backend"

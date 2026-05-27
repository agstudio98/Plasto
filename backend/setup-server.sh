#!/bash
# Script para configurar MongoDB y el Backend de Plasto como servicios de sistema

# 1. Crear directorios de datos
sudo mkdir -p /var/lib/mongodb/Plasto
sudo chown -R mongodb:mongodb /var/lib/mongodb/Plasto
sudo chmod -R 755 /var/lib/mongodb/Plasto

# 2. Crear archivo de configuración de MongoDB independiente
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

# 3. Crear el servicio systemd para MongoDB Plasto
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

# 4. Habilitar y arrancar el servicio
sudo systemctl daemon-reload
sudo systemctl enable mongod-Plasto
sudo systemctl start mongod-Plasto

echo "MongoDB para Plasto configurado en el puerto 27017."
echo "Puedes verificar el estado con: sudo systemctl status mongod-Plasto"

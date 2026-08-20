#!/bin/bash
# Em caso de está usando o Windows, use o Git Bash para executar o script:
# ./bootstrap.sh

echo "Limpando containers..."
docker-compose down -v

echo "Instalando dependências..."
npm install

echo "Iniciando containers..."
docker-compose up -d

echo "Aguardando containers subirem..."
while ! docker-compose ps | grep -q "Up"; do
  sleep 1
done

echo "Executando migrations..."
node ace migration:run

# echo "Executando triggers..."
# node ace run:triggers

echo "Inserindo dados de teste..."
node ace db:seed --files="database/seeders/index.ts"

echo "Iniciando servidor..."
npm run dev

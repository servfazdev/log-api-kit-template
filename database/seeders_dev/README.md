Esses dados só vão executar se NODE_ENV=development, caso NODE_ENV=production não irá executar.

É um data_test.ts que irá executar ao rodar o comando:
`node ace db:seed --files database/seeders_dev/index.ts`

OBS: esse dump possui dados não reais que servem apenas para auxiliar na amostragem de informações tanto em test para back como front.

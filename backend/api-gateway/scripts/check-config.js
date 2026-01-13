require('dotenv').config();

const required = [
'PORT',
'NODE_ENV',
'JWT_SECRET',
'USERS_SERVICE_URL',
'TRIPS_SERVICE_URL',
'RESERVATIONS_SERVICE_URL'
];

console.log('Vérification de la configuration...\n');

let valid = true;

required.forEach(key => {
if (!process.env[key]) {
    console.error(`${key} manquant dans .env`);
    valid = false;
} else {
    console.log(`${key}: ${key === 'JWT_SECRET' ? '***' : process.env[key]}`);
}
});

if (!valid) {
console.error('\n  Configuration invalide. Vérifiez votre fichier .env');
process.exit(1);
}

console.log('\n Configuration valide !');
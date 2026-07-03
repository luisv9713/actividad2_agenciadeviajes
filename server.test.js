// backend/server.test.js
const request = require('supertest');
const app = require('./server'); // Importamos tu servidor

describe('Pruebas automatizadas de la API de Reservas', () => {
    
    // Prueba 1: Verificar que el GET funcione correctamente
    it('1. Debería obtener la lista de reservas (GET /api/reservations)', async () => {
        const response = await request(app).get('/api/reservations');
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('data');
    });

    // Prueba 2: Verificar que el POST guarde una reserva
    it('2. Debería crear una nueva reserva (POST /api/reservations)', async () => {
        const nuevaReserva = {
            client_name: "Usuario de Prueba",
            package_name: "Test Cancún"
        };
        const response = await request(app).post('/api/reservations').send(nuevaReserva);
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('id');
        expect(response.body.client_name).toBe("Usuario de Prueba");
    });

    // Prueba 3: Verificar la seguridad / Rutas inexistentes
    it('3. Debería devolver error 404 al acceder a una ruta que no existe', async () => {
        const response = await request(app).get('/api/ruta-falsa-que-no-existe');
        expect(response.statusCode).toBe(404);
    });

});
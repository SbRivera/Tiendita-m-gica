import app from './app';
import { env } from './config/env';
import { testConnection } from './config/database';

async function bootstrap() {
  try {
    await testConnection();
    // Escucha en 0.0.0.0 para ser accesible desde la red local
    app.listen(env.port, '0.0.0.0', () => {
      console.log(`🚀  Backend corriendo en http://0.0.0.0:${env.port}`);
      console.log(`    Desde la red: http://<IP_VM>:${env.port}`);
    });
  } catch (err) {
    console.error('❌  No se pudo iniciar el servidor:', err);
    process.exit(1);
  }
}

bootstrap();

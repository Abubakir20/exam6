import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import 'dotenv/config';

class App {
  static async startApp() {
    const port = Number(process.env.PORT)

    const app = await NestFactory.create(AppModule);
    await app.listen(port, () => console.log('Server is running on port', port));
  }
}

App.startApp();
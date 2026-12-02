import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';

class App {
  static async startApp() {
    const port = Number(process.env.PORT)

    const app = await NestFactory.create(AppModule);

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true
      }),
    )

    await app.listen(port, () => console.log('Server is running on port', port));
  }
}

App.startApp();
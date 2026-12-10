import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import { env } from './config';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export default class App {
  static async startApp() {
    const port = Number(process.env.PORT) || 3000;

    const app = await NestFactory.create(AppModule);

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );
    
    app.use(cookieParser());
    app.enableCors({ origin: env.CLIENT_URL.split(','), credentials: true });

    const config = new DocumentBuilder()
      .setTitle('API Documentation')
      .setDescription('Loyiha API hujjatlari')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: { persistAuthorization: true },
    });

    await app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
      console.log(`Swagger is available at http://localhost:${port}/api/docs`);
    });
  }
}

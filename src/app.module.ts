import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import PrismaModule from './config/database/prisma.module';
import { RedisModule } from './config/redis/redis.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { RoleModule } from './modules/role/role.module';
import { PermissionModule } from './modules/permission/permission.module';
import { LanguageModule } from './modules/language/language.module';
import { PartOfSpeechModule } from './modules/part-of-speech/part-of-speech.module';
import { PropertyCategoryModule } from './modules/property-category/property-category.module';
import { PropertyModule } from './modules/property/property.module';
import { DictionaryModule } from './modules/dictionary/dictionary.module';
import { WordModule } from './modules/word/word.module';
import { MeaningModule } from './modules/meaning/meaning.module';
import { ExampleModule } from './modules/example/example.module';
import { PronunciationCategoryModule } from './modules/pronunciation-category/pronunciation-category.module';
import { PronunciationModule } from './modules/pronunciation/pronunciation.module';
import { WordListCategoryModule } from './modules/word-list-category/word-list-category.module';
import { WordListModule } from './modules/word-list/word-list.module';
import { WordListItemModule } from './modules/word-list-item/word-list-item.module';
import { AuthenticationGuard } from './core/guard/authentication.guard';
import { AuthorizationGuard } from './core/guard/authorization.guard';

@Module({
  imports: [
    PrismaModule,
    RedisModule,
    AuthModule,
    UserModule,
    RoleModule,
    PermissionModule,
    LanguageModule,
    PartOfSpeechModule,
    PropertyCategoryModule,
    PropertyModule,
    DictionaryModule,
    WordModule,
    MeaningModule,
    ExampleModule,
    PronunciationCategoryModule,
    PronunciationModule,
    WordListCategoryModule,
    WordListModule,
    WordListItemModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: AuthenticationGuard },
    { provide: APP_GUARD, useClass: AuthorizationGuard },
  ],
})
export class AppModule {}

import { Global, Module } from "@nestjs/common";
import { RoleController } from "./role.controller";
import { RoleService } from "./role.service";
import { PrismaService } from "../../config/database/prisma.service";

@Module({
    controllers: [RoleController],
    providers: [RoleService],
})

export class RoleModule {}
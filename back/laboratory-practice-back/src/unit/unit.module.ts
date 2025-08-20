import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { UnitService } from "./unit.service";
import { UnitResolver } from "./unit.resolver";

@Module({
    imports:[PrismaModule],
    providers:[UnitService,UnitResolver]
})
export class UnitModule{}
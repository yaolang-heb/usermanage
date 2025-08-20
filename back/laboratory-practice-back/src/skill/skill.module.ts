import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { SkillResolver } from "./skill.resolver";
import { SkillService } from "./skill.service";


@Module({
    imports:[PrismaModule],
    providers:[SkillResolver,SkillService]
})
export class SkillModule{}
import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { ExperienceService } from "./experience.service";
import { ExperienceResolver } from "./experience.resolver";

@Module({
    imports:[PrismaModule],
    providers:[ExperienceService,ExperienceResolver]
})
export class ExperienceModule{}
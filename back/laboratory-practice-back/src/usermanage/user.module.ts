import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { UserManageService } from "./user.service";
import { UserManageResolver } from "./user.resolver";
import { registerEnumType } from "@nestjs/graphql";
import { Gender } from "@prisma/client";

@Module({
    imports:[PrismaModule],
    providers:[UserManageService,UserManageResolver]
})
export class UserManageModule{
    constructor(){
        registerEnumType(Gender,{
            name:"Gender",
            description:"用户性别",
            valuesMap:{
                MALE: { description: '男性' },
                FEMALE: { description: '女性' },
            }
        })
    }
}
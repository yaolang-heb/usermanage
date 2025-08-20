import { Field,ID,ObjectType } from "@nestjs/graphql";
import { Gender } from "@prisma/client";
import { UnitType } from "../unit/unit.type";
import { SKillType } from "src/skill/skill.type";

@ObjectType('UserManage')
export class UserManageType{
    @Field(type =>ID)
    id:number;

    @Field()
    account:string;

    @Field()
    name:string;

    @Field(()=>Gender)
    gender:Gender;

    @Field()
    age:number;

    @Field()
    address:string;

    @Field()
    status:boolean;

    @Field()
    createdDate:Date;

    @Field(() =>UnitType,{nullable:true})
    unit?:UnitType;
    
    @Field(()=> [SKillType],{nullable:true})
    skills?:SKillType[]
}
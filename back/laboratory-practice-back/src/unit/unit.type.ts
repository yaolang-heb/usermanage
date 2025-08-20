import { Field,Int, ObjectType } from "@nestjs/graphql";
import { UserManageType } from "src/usermanage/user.type";

@ObjectType()
export class UnitType {
    @Field(()=>Int)
    id:number;

    @Field()
    number:String;

    @Field()
    name:String;

    @Field()
    createdDate:Date;

    @Field(()=>UserManageType,{nullable: true})
    manager:UserManageType;
}
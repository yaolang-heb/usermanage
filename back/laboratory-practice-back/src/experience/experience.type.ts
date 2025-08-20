import { Field,ID,ObjectType } from "@nestjs/graphql";
import { UserManageType } from "src/usermanage/user.type";

@ObjectType('Experience')
export class ExperienceType{
    @Field(type =>ID)
    id:number;

    @Field()
    workName:string;

    @Field()
    address:string;

    @Field()
    startDate:Date;

    @Field()
    endDate:Date;

    @Field()
    createDate:Date;

    @Field(() =>UserManageType,{nullable:true})
    manager?:UserManageType;
}
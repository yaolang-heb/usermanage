import { Field, InputType, Int, ObjectType } from "@nestjs/graphql";
import { UserManageType } from "src/usermanage/user.type";

@ObjectType()
export class SKillType {
    @Field(()=>Int)
    id:number;

    @Field()
    name:String;

    @Field()
    description:String;

    @Field()
    createdDate:Date;

    @Field(()=>[UserManageType],{nullable:true})
    manager?:UserManageType[];
}

@InputType()
export class SearchSkillInput{
    @Field({nullable:true})
    name?:string;

    @Field({nullable:true})
    description?:string;
}

@InputType()
export class CreateSkillInput{
    @Field()
    name:string;

    @Field()
    description:string;

    @Field(()=>[Int],{nullable:true})
    managerId?: number[] ;
}

@InputType()
export class UpdateSkillInput{
    @Field(()=>Int)
    id:number;

    @Field({nullable:true})
    name?:string;

    @Field({nullable:true})
    description?:string;

    @Field(() => [Int],{nullable:true})
    managerId?: number[] ;
}
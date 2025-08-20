import { Field,InputType } from "@nestjs/graphql";
import { Gender } from "@prisma/client";

@InputType()
export class CreateInput{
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
}
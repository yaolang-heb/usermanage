import { Field,ID,InputType, Int } from "@nestjs/graphql";
import { Gender } from "@prisma/client";

@InputType()
export class UpdateInput{    
    @Field({ nullable: true })
    account!:string;

    @Field({ nullable: true })
    name:string;

    @Field(()=>Gender,{ nullable: true })
    gender:Gender;

    @Field({ nullable: true })
    age:number;

    @Field({ nullable: true })
    address:string;

    @Field({ nullable: true })
    status:boolean;

    @Field(() => Int , {nullable:true})
    unitId?:number | null ;

    @Field(()=> [Int] , {nullable: true})
    skillIds?:number[];
}
import { Field,InputType, Int } from "@nestjs/graphql";

@InputType()
export class UpdateExperienceInput{
    @Field(()=>Int)
    id:number;

    @Field({nullable:true})
    workName?:string;

    @Field({nullable:true})
    address?:string;

    @Field({nullable:true})
    startDate?:Date;

    @Field({nullable:true})
    endDate?:Date;

    @Field(()=>Int,{nullable:true})
    managerId?:number;
}
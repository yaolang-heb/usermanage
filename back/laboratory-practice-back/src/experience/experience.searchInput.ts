import { Field,InputType } from "@nestjs/graphql";

@InputType()
export class SearchExperienceInput{
    @Field({nullable:true})
    workName?:string;

    @Field({nullable:true})
    address?:string;
}
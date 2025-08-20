import { Field,InputType } from "@nestjs/graphql";

@InputType()
export class SearchUnitInput{
    @Field({nullable:true})
    number?:string;

    @Field({nullable:true})
    name?:string;
}
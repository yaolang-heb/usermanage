import { Field,InputType } from "@nestjs/graphql";

@InputType()
export class SearchInput{
    @Field({nullable:true})
    account?:string;

    @Field({nullable:true})
    name?:string;
}
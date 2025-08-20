import { Field,InputType, Int } from "@nestjs/graphql";

@InputType()
export class UpdateUnitInput{
    @Field(() =>Int)
    id:number;

    @Field({nullable:true})
    number?:string;

    @Field({nullable:true})
    name?:string;
}
import { Field,InputType } from "@nestjs/graphql";

@InputType()
export class CreateUnitInput{
    @Field()
    number:string;

    @Field()
    name:string;
}
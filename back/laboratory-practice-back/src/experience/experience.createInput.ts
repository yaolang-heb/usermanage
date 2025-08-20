import { Field,InputType } from "@nestjs/graphql";

@InputType()
export class CreateExperienceInput{
    @Field()
    workName:string;

    @Field()
    address:string;

    @Field()
    startDate:Date;

    @Field({nullable:true})
    endDate:Date;
}
import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import { ExperienceType } from "./experience.type";
import { ExperienceService } from "./experience.service";
import { SearchExperienceInput } from "./experience.searchInput";
import { CreateExperienceInput } from "./experience.createInput";
import { UpdateExperienceInput } from "./experience.updateinput";


@Resolver()
export class ExperienceResolver{
    constructor(
        private experienceService:ExperienceService
    ){}

    @Query(()=> [ExperienceType])
    getExperience(
        @Args('search',{nullable:true})search?:SearchExperienceInput
    ){
        return this.experienceService.getAll(search);
    }

    @Mutation(returns => ExperienceType)
    createExperience(
        @Args('userManageId')userManageId:number,
        @Args('createExperienceInput')createExperienceInput:CreateExperienceInput
    ){
        return this.experienceService.createExperience(userManageId,createExperienceInput)
    } 

    @Mutation(returns => ExperienceType)
    deleteExperience
    (
        @Args('id')id:number
    ){
        return this.experienceService.delete(id);
    }

    @Mutation(returns => ExperienceType)
    updateExperience(
        @Args('updateExperience')updateExperience:UpdateExperienceInput
    ){
        return this.experienceService.updateExperience(updateExperience)
    }
}
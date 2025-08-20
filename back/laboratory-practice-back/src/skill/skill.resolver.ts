import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { SkillService } from './skill.service';
import { CreateSkillInput, SearchSkillInput, SKillType, UpdateSkillInput } from './skill.type';


@Resolver(() => SKillType)
export class SkillResolver {
  constructor(private readonly SkillService: SkillService) {}

  @Query(() => [SKillType])
  getSkills(
    @Args('search',{nullable:true})search?:SearchSkillInput
  ) {
    return this.SkillService.getSkills(search);
  }

  @Mutation(returns => SKillType) 
  createSkill(
    @Args('createSkill')createUnitInput:CreateSkillInput
  ){
    return this.SkillService.createSkill(createUnitInput)
  } 
   

  @Mutation(returns => SKillType)
  deleteSkill(
    @Args('id')id:number
  ){
    return this.SkillService.deleteSkill(id);
  }

  @Mutation(returns => SKillType)
  updateSkill(
    @Args('updateSkill')updateSkill:UpdateSkillInput
  ){
    return this.SkillService.updateSkill(updateSkill);
  }
}
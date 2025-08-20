import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UnitService } from './unit.service';
import { UnitType } from './unit.type';
import { CreateUnitInput } from './unit.createinput';
import { SearchUnitInput } from './unit.serchinput';
import { UpdateUnitInput } from './unit.updateinput';

@Resolver(() => UnitType)
export class UnitResolver {
  constructor(private readonly unitService: UnitService) {}

  @Query(() => [UnitType])
  getUnits(
    @Args('search',{nullable:true})search?:SearchUnitInput
  ) {
    return this.unitService.getUnits(search);
  }

  @Mutation(returns => UnitType) 
  createUnit(
    @Args('createUnit')createUnitInput:CreateUnitInput
  ){
    return this.unitService.createUnit(createUnitInput)
  } 
   

  @Mutation(returns => UnitType)
  deleteUnit(
    @Args('id')id:number
  ){
    return this.unitService.delete(id);
  }

  @Mutation(returns => UnitType)
  updateUnit(
    @Args('updateUnit')updateUnitInput:UpdateUnitInput
  ){
    return this.unitService.updateUnit(updateUnitInput);
  }
}
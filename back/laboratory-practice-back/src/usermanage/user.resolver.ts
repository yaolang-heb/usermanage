import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import { UserManageService } from "./user.service";
import { UserManageType } from "./user.type";
import { CreateInput } from "./user.createinput";
import { UpdateInput } from "./user.updateinput";
import { SearchInput } from "./user.searchinput";

@Resolver()
export class UserManageResolver{
    constructor(
        private usermanegeService:UserManageService
    ){}

    @Query(()=> [UserManageType])
    getuser(
        @Args('search',{nullable:true})search?:SearchInput
    ){
        return this.usermanegeService.getAll(search);
    }

    @Mutation(returns => UserManageType)
    createUserManage(
        @Args('createUserManageInput')createUserManageInput:CreateInput
    ){
        return this.usermanegeService.createUser(createUserManageInput)
    } 

    @Mutation(returns => UserManageType)
    delete
    (
        @Args('account')account:string
    ){
        return this.usermanegeService.delete(account);
    }

    @Mutation(returns => UserManageType)
    updateUserManage(
        @Args('updateUserManageInput')updateUserManageInput:UpdateInput
    ){
        return this.usermanegeService.updateUser(updateUserManageInput)
    }
}
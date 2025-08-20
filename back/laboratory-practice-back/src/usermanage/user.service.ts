import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateInput } from './user.createinput';
import { UpdateInput } from './user.updateinput';
import { UserManageType } from './user.type';
import { SearchInput } from './user.searchinput';
import { Prisma } from '@prisma/client';

@Injectable()
export class UserManageService {
  constructor(private prisma: PrismaService) {}

  async getAll(search?: SearchInput) {
    // 构建 WHERE 条件
    const where: Prisma.UserManageWhereInput = {};

    if (search) {
      // 创建一个条件数组用于 AND 连接
      const andConditions: Prisma.UserManageWhereInput[] = [];

      // 账号模糊查询
      if (search.account) {
        andConditions.push({
          account: {
            contains: search.account,
            mode: 'insensitive',
          },
        });
      }

      // 姓名模糊查询
      if (search.name) {
        andConditions.push({
          name: {
            contains: search.name,
            mode: 'insensitive',
          },
        });
      }

      // 应用 AND 条件（当有至少一个条件时）
      if (andConditions.length > 0) {
        where.AND = andConditions;
      }
    }

    // 执行查询并返回结果
    return this.prisma.userManage.findMany({ 
      where,
      orderBy:{
      id:'asc',
      } ,
      include:{
        unit:true,
        skills:true,
      }
    });
  }

  async findByAccount(account: string) {
    return this.prisma.userManage.findUnique({
      where: { account },
      include:{unit: true}
    });
  }

  async createUser(createInput: CreateInput) {
    const { account, name, gender, age, status, address } = createInput;
    if (await this.findByAccount(account)) {
      throw new Error(`账户${account}已存在`);
    }
    const user = this.prisma.userManage.create({
      data: {
        account,
        name,
        gender,
        address,
        age,
        status,
      },
    });
    return user;
  }

  async delete(account: string) {
    const user = this.findByAccount(account);
    if (!user) {
      throw new Error(`账号不存在`);
    }
    return this.prisma.userManage.delete({ where: { account } });
  }

  // async updateUser(updateInput: UpdateInput) {
  //   const { account, ...updateData } = updateInput;
  //   const user = await this.findByAccount(account);
  //   if (!user) {
  //     throw new Error(`未找到账号 ${account} 的用户`);
  //   }

  //   let unitOperation = {};

  //   if (updateData.unitId !== undefined) {
  //     if (updateData.unitId === null) {
  //       // 断开单位关联
  //       unitOperation = { unit: { disconnect: true } };
  //     } else {
  //       // 验证单位是否存在
  //       const unitExists = await this.prisma.unit.findUnique({
  //         where: { id: updateData.unitId }
  //       });
        
  //       if (!unitExists) {
  //         throw new Error(`未找到ID为 ${updateData.unitId} 的单位`);
  //       }
        
  //       unitOperation = { unit: { connect: { id: updateData.unitId } } };
  //     }
      
  //     // 从更新数据中移除 unitId，避免直接更新外键
  //     delete updateData.unitId;
  //   }

  //   const updatedUser = await this.prisma.userManage.update({
  //     where: { account },
  //     data:{
  //       ...updateData,
  //       ...unitOperation
  //     } ,
  //     include:{unit: true}
  //   });
  //   return updatedUser;
  // }
  async updateUser(updateInput: UpdateInput){
    const { account,unitId,skillIds, ...data } = updateInput;
    const user = await this.findByAccount(account);
    if (!user) {
      throw new Error(`未找到账号 ${account} 的用户`);
    }
    const updateData:Prisma.UserManageUpdateInput = {
      ...data,
      unit:unitId !==undefined ?(
        unitId ?{connect: {id: unitId}}: {disconnect: true}
      ): undefined, 
    };
    if(skillIds !== undefined){
      updateData.skills ={
        set: skillIds.map(id => ({id}))
      };
    }
    return this.prisma.userManage.update({
      where: {account},
      data: updateData,
      include: {
        unit: true,
        skills: true
      }
    })
  }
}

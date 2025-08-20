import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { SearchExperienceInput } from './experience.searchInput';
import { CreateExperienceInput } from './experience.createInput';
import { UpdateExperienceInput } from './experience.updateinput';


@Injectable()
export class ExperienceService {
  constructor(private prisma: PrismaService) {}

  async getAll(search?: SearchExperienceInput) {
    // 构建 WHERE 条件
    const where: Prisma.ExperienceWhereInput = {};

    if (search) {
      // 创建一个条件数组用于 AND 连接
      const andConditions: Prisma.ExperienceWhereInput[] = [];

      // 账号模糊查询
      if (search.workName) {
        andConditions.push({
          workName: {
            contains: search.workName,
            mode: 'insensitive',
          },
        });
      }

      // 姓名模糊查询
      if (search.address) {
        andConditions.push({
          address: {
            contains: search.address,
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
    return this.prisma.experience.findMany({ 
      where,
      orderBy:{
      id:'asc',
      } ,
      include:{
        manager:true,
      }
    });
  }

  async createExperience(userManageId: number,createInput: CreateExperienceInput) {
    return this.prisma.experience.create({
      data: {
        ...createInput,
        userManageId
      },
    });
  }

  async delete(id:number) {
    const experience = this.prisma.experience.findUnique({where:{id}})
    if (!experience) {
      throw new Error(`不存在该段经历`);
    }
    return this.prisma.experience.delete({ where: { id } });
  }
  
  async updateExperience(updateExperienceInput:UpdateExperienceInput) {
    const {id,managerId,...updateData} = updateExperienceInput
    const experience = this.prisma.experience.findUnique({where:{id}})
    if (!experience) {
      throw new Error(`不存在该段经历`);
    }
    return this.prisma.experience.update({
      where:{id},
      data:{
        ...updateData,
        userManageId: managerId
      },
      include: {
        manager: true
      }
    })
  }
}

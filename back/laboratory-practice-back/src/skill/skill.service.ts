import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { CreateSkillInput, SearchSkillInput, UpdateSkillInput } from './skill.type';


@Injectable()
export class SkillService {
  constructor(private prisma: PrismaService) {}

  async getSkills(search?:SearchSkillInput) {
    const where: Prisma.SkillWhereInput = {};

    if(search){
      const andConditions:Prisma.SkillWhereInput[] = [];

      if (search.name) {
        andConditions.push({
          name: {
            contains: search.name,
            mode: 'insensitive',
          },
        });
      }
      if (search.description) {
        andConditions.push({
          description: {
            contains: search.description,
            mode: 'insensitive',
          },
        });
      }
      if (andConditions.length > 0) {
        where.AND = andConditions;
      }
    }

    return this.prisma.skill.findMany({
      where,
      orderBy: {
        id: 'asc',
      },
      include: {
        manager: true
      }
    });
  }

  async createSkill(createUnitInput:CreateSkillInput){
    const {name,description,managerId} = createUnitInput;
    if(await this.prisma.skill.findUnique({where:{name}})){
      throw new Error (`单位名称已存在`)
    }
    const skill = this.prisma.skill.create({
      data: {
        name,
        description,
        manager:{
          connect: managerId?.map(id=>({id}))
        }
      },
    });
    return skill;
  }

  async deleteSkill(id: number) {
    const skill = this.prisma.skill.findUnique({
      where:{id},
      include:{manager:true}
    });
    if (!skill) {
      throw new Error(`技能不存在`);
    }
    if(skill.manager !== null){
      throw new Error(`该技能存在用户，无法删除`);
    }
    return this.prisma.skill.delete({ where: { id } });
  }

  async updateSkill(updateSkillInput:UpdateSkillInput){
    const {id, managerId,...Data} = updateSkillInput;
    const skill = this.prisma.skill.findUnique({where:{id}});
    if(!skill) {
      throw new Error(`未找到该技能`);
    }
    const updateData:any ={...Data} ;
    if(managerId !== undefined) {
      updateData.manager = {
        set: managerId.map(id =>({id}))
      }
    }
    return this.prisma.skill.update({
      where:{id},
      data:updateData,
      include:{
        manager: true
      }
    })
  }
}
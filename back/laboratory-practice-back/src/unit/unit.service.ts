import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUnitInput } from './unit.createinput';
import { SearchUnitInput } from './unit.serchinput';
import { Prisma } from '@prisma/client';
import { UpdateUnitInput } from './unit.updateinput';


@Injectable()
export class UnitService {
  constructor(private prisma: PrismaService) {}

  async getUnits(search?:SearchUnitInput) {
    const where: Prisma.UnitWhereInput = {};

    if(search){
      const andConditions:Prisma.UnitWhereInput[] = [];

      if (search.number) {
        andConditions.push({
          number: {
            contains: search.number,
            mode: 'insensitive',
          },
        });
      }
      if (search.name) {
        andConditions.push({
          name: {
            contains: search.name,
            mode: 'insensitive',
          },
        });
      }
      if (andConditions.length > 0) {
        where.AND = andConditions;
      }
    }

    return this.prisma.unit.findMany({
      where,
      orderBy: {
        id: 'asc',
      },
      include: {
        manager: true
      }
    });
  }

  async createUnit(createUnitInput:CreateUnitInput){
    const {number,name} = createUnitInput;
    if(await this.prisma.unit.findUnique({where:{number}})){
      throw new Error (`单位编号已存在`)
    }else if(await this.prisma.unit.findUnique({where:{name}})){
      throw new Error (`单位名称已存在`)
    }
    const unit = this.prisma.unit.create({
      data: {
        number,
        name,
      },
    });
    return unit;
  }

  async delete(id: number) {
    const unit = this.prisma.unit.findUnique({
      where:{id},
      include: {manager: true}
    });
    if (!unit) {
      throw new Error(`账号不存在`);
    }
    if(unit.manager !== null){
      throw new Error(`该单位存在用户，无法删除`);
    }
    return this.prisma.unit.delete({ where: { id } });
  }

  async updateUnit(updateUnitInput:UpdateUnitInput){
    const {id,...updateData} = updateUnitInput;
    const unit = await this.prisma.unit.findUnique({where:{id}})
    if(!unit) {
      throw new Error(`未找到的该单位`);
    }
    return this.prisma.unit.update({
      where:{id},
      data:{
        ...updateData
      }
    })
  }
}
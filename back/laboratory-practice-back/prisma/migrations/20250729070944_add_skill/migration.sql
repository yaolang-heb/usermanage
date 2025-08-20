-- CreateTable
CREATE TABLE "Skill" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_SkillToUserManage" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Skill_name_key" ON "Skill"("name");

-- CreateIndex
CREATE UNIQUE INDEX "_SkillToUserManage_AB_unique" ON "_SkillToUserManage"("A", "B");

-- CreateIndex
CREATE INDEX "_SkillToUserManage_B_index" ON "_SkillToUserManage"("B");

-- AddForeignKey
ALTER TABLE "_SkillToUserManage" ADD CONSTRAINT "_SkillToUserManage_A_fkey" FOREIGN KEY ("A") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SkillToUserManage" ADD CONSTRAINT "_SkillToUserManage_B_fkey" FOREIGN KEY ("B") REFERENCES "UserManage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

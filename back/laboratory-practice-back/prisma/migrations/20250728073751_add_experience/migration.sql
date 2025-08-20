-- CreateTable
CREATE TABLE "Experience" (
    "id" SERIAL NOT NULL,
    "workName" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "createDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userManageId" INTEGER NOT NULL,

    CONSTRAINT "Experience_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Experience" ADD CONSTRAINT "Experience_userManageId_fkey" FOREIGN KEY ("userManageId") REFERENCES "UserManage"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

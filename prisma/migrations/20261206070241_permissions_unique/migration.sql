-- CreateIndex
CREATE UNIQUE INDEX "Permissions_resource_action_key" ON "Permissions"("resource", "action");

"use client";

import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/components/ui/tabs";
import { AdminBankAccountForm } from "@/components/features/admin-settings/admin-bank-account-form";
import { MyPhoneCard } from "@/components/features/settings/my-phone-card";
import { SettingsProfileTab } from "@/components/features/settings/settings-profile-tab";
import type { AuthenticatedMember } from "@/types/auth";

interface AdminSettingsProfileTabProps {
  member: AuthenticatedMember;
}

export function AdminSettingsProfileTab({
  member,
}: AdminSettingsProfileTabProps) {
  return (
    <Tabs defaultValue="user">
      <TabsList>
        <TabsTab value="user">User</TabsTab>
        <TabsTab value="bank">Bank Accounts</TabsTab>
        <TabsIndicator />
      </TabsList>

      <TabsPanel value="user" className="space-y-8">
        <SettingsProfileTab member={member} />
        <MyPhoneCard />
      </TabsPanel>
      <TabsPanel value="bank">
        <AdminBankAccountForm member={member} />
      </TabsPanel>
    </Tabs>
  );
}

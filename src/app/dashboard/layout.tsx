import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import Navbar from "../components/Navbar";
import PreNavbar from "../components/PreNavbar";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  return (
    <>
      <PreNavbar />
      <Navbar />
      {children}
    </>
  );
}

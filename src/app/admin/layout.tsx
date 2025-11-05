import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "../../lib/prisma";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import Navbar from "../components/Navbar";
import PreNavbar from "../components/PreNavbar";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const userSession = await currentUser();
  if (!userSession) redirect("/sign-in");

  const user = await prisma.user.findUnique({ where: { clerkUserId: userSession.id } });
  if (user?.role !== "admin") {
    redirect("/unauthorized");
  }

  return (
    <>
      <PreNavbar />
      <Navbar />
      {children}
    </>
  );
}

import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "../../../lib/prisma";

export async function GET() {
  const clerkUser = await currentUser();
  if (!clerkUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = clerkUser.id;

  const dbUser = await prisma.user.findUnique({ where: { clerkUserId: userId } });
  if (!dbUser) {
    // Optionally create on the fly using Clerk data
    const email = clerkUser?.primaryEmailAddress?.emailAddress || clerkUser?.emailAddresses?.[0]?.emailAddress || "";
    const created = await prisma.user.upsert({
      where: { clerkUserId: userId },
      update: {},
      create: { clerkUserId: userId, email },
    });
    return NextResponse.json({ role: created.role });
  }

  return NextResponse.json({ role: dbUser.role });
}

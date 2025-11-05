import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "../../../lib/prisma";

export default async function AuthCallbackPage() {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }
  
  const email =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddresses?.[0]?.emailAddress ||
    `${user.id}@placeholder.local`;

  console.log("🔵 Auth Callback - Clerk User ID:", user.id);
  console.log("🔵 Auth Callback - Email:", email);

  try {
    // Ensure a single DB record per Clerk user. If not found by clerkUserId, try email.
    const existingByClerk = await prisma.user.findUnique({ where: { clerkUserId: user.id } });
    console.log("🔵 Existing user by Clerk ID:", existingByClerk ? "Found" : "Not found");

    if (!existingByClerk) {
      const existingByEmail = await prisma.user.findUnique({ where: { email } });
      console.log("🔵 Existing user by email:", existingByEmail ? "Found" : "Not found");

      if (existingByEmail) {
        console.log("🔵 Updating existing user with Clerk ID...");
        await prisma.user.update({ where: { email }, data: { clerkUserId: user.id } });
        console.log("✅ User updated successfully");
      } else {
        console.log("🔵 Creating new user...");
        const newUser = await prisma.user.create({ data: { clerkUserId: user.id, email } });
        console.log("✅ User created successfully:", newUser);
      }
    }

    const dbUser = await prisma.user.findUnique({ where: { clerkUserId: user.id } });
    console.log("🔵 Final DB user:", dbUser);
    
    const role = dbUser?.role || "user";
    console.log("🔵 User role:", role);

    if (role === "admin") {
      redirect("/admin/dashboard");
    } else {
      redirect("/dashboard");
    }
  } catch (error) {
    console.error("❌ Error in auth callback:", error);
    console.error("❌ Error details:", JSON.stringify(error, null, 2));
    throw error;
  }
}

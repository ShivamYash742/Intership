import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function GET() {
  try {
    console.log("🔵 Testing database connection...");
    
    // Test connection by counting users
    const userCount = await prisma.user.count();
    console.log("✅ Database connected! User count:", userCount);
    
    // List all users
    const allUsers = await prisma.user.findMany();
    console.log("✅ All users:", allUsers);
    
    return NextResponse.json({ 
      success: true, 
      userCount,
      users: allUsers,
      message: "Database connection successful" 
    });
  } catch (error: any) {
    console.error("❌ Database connection failed:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      details: error 
    }, { status: 500 });
  }
}

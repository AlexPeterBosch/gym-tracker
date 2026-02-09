import { NextRequest, NextResponse } from "next/server";
import { workoutStorage } from "@/lib/data/storage";

export async function GET(request: NextRequest) {
  try {
    const workouts = workoutStorage.getAll();
    return NextResponse.json(workouts);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch workouts" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const workout = await request.json();
    workoutStorage.addWorkout(workout);
    return NextResponse.json({ success: true, workout });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create workout" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, updates } = await request.json();
    workoutStorage.updateWorkout(id, updates);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update workout" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    workoutStorage.deleteWorkout(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete workout" },
      { status: 500 }
    );
  }
}
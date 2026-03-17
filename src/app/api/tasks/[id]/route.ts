import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongoose';
import Task from '@/models/Task';
import { requireAuth } from '@/lib/auth';
import { encryptAES, decryptAES } from '@/lib/crypto';
import mongoose from 'mongoose';

function isValidObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function GET(req: NextRequest, context: any) {
  try {
    const { userId } = requireAuth(req);
    const id = context?.params?.id;

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid Task ID' }, { status: 400 });
    }

    await connectDB();
    const task = await Task.findOne({ _id: id, owner: userId });
    if (!task) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    return NextResponse.json({
      id: task._id,
      title: task.title,
      description: decryptAES(task.descriptionEncrypted),
      status: task.status,
      createdAt: task.createdAt,
    }, { status: 200 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, context: any) {
  try {
    const { userId } = requireAuth(req);
    const id = context?.params?.id;
    const { title, description, status } = await req.json();

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid Task ID' }, { status: 400 });
    }

    await connectDB();
    const task = await Task.findOne({ _id: id, owner: userId });
    if (!task) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    if (title) task.title = title.trim();
    if (description) task.descriptionEncrypted = encryptAES(description.trim());
    if (['pending', 'in-progress', 'completed'].includes(status)) task.status = status;

    await task.save();

    return NextResponse.json({ message: 'Task updated' }, { status: 200 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: any) {
  try {
    const { userId } = requireAuth(req);
    const id = context?.params?.id;

    if (!id || !isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid Task ID' }, { status: 400 });
    }

    await connectDB();
    const deleted = await Task.findOneAndDelete({ _id: id, owner: userId });
    if (!deleted) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Task deleted' }, { status: 200 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

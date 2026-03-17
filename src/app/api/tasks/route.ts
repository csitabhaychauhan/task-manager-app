import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongoose';
import Task from '@/models/Task';
import { requireAuth } from '@/lib/auth';
import { encryptAES, decryptAES } from '@/lib/crypto';

export async function GET(req: NextRequest) {
  try {
    const { userId } = requireAuth(req);
    await connectDB();

    const page = Number(req.nextUrl.searchParams.get('page') || '1');
    const limit = Math.min(Number(req.nextUrl.searchParams.get('limit') || '10'), 50);
    const status = req.nextUrl.searchParams.get('status');
    const search = req.nextUrl.searchParams.get('search');

    const filter: any = { owner: userId };
    if (status) {
      filter.status = status;
    }
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const total = await Task.countDocuments(filter);
    const tasks = await Task.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const data = tasks.map((task) => ({
      id: task._id,
      title: task.title,
      description: decryptAES(task.descriptionEncrypted),
      status: task.status,
      createdAt: task.createdAt,
    }));

    return NextResponse.json({ data, total, page, limit }, { status: 200 });
  } catch (err: any) {
    console.error(err);
    if (err.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = requireAuth(req);
    const { title, description, status } = await req.json();

    if (!title?.trim() || !description?.trim()) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 422 });
    }

    const allowedStatuses = ['pending', 'in-progress', 'completed'];
    const finalStatus = allowedStatuses.includes(status) ? status : 'pending';

    await connectDB();
    const task = await Task.create({
      title: title.trim(),
      descriptionEncrypted: encryptAES(description.trim()),
      status: finalStatus,
      owner: userId,
    });

    return NextResponse.json({
      id: task._id,
      title: task.title,
      description,
      status: task.status,
      createdAt: task.createdAt,
    }, { status: 201 });
  } catch (err: any) {
    console.error(err);
    if (err.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

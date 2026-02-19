// Simple in-memory store (will be replaced by Convex later)
// This provides a working app without needing Convex setup immediately

import { Task, ContentItem, CalendarEvent } from './types';
import { sampleTasks, sampleContent, sampleEvents } from './data';

// Clone sample data so mutations don't affect originals
let tasks: Task[] = [...sampleTasks];
let content: ContentItem[] = [...sampleContent];
let events: CalendarEvent[] = [...sampleEvents];

export function getTasks(): Task[] { return tasks; }
export function getContent(): ContentItem[] { return content; }
export function getEvents(): CalendarEvent[] { return events; }

export function addTask(task: Omit<Task, 'id' | 'createdAt'>): Task {
  const newTask: Task = {
    ...task,
    id: Date.now().toString(),
    createdAt: new Date().toISOString().split('T')[0],
  };
  tasks.push(newTask);
  return newTask;
}

export function updateTaskStatus(id: string, status: Task['status']): Task | null {
  const task = tasks.find(t => t.id === id);
  if (task) task.status = status;
  return task || null;
}

export function addContentItem(item: Omit<ContentItem, 'id' | 'createdAt'>): ContentItem {
  const newItem: ContentItem = {
    ...item,
    id: Date.now().toString(),
    createdAt: new Date().toISOString().split('T')[0],
  };
  content.push(newItem);
  return newItem;
}

export function updateContentStatus(id: string, status: ContentItem['status']): ContentItem | null {
  const item = content.find(c => c.id === id);
  if (item) item.status = status;
  return item || null;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  status: 'todo' | 'in-progress' | 'done';
  createdAt: string;
  priority?: 'low' | 'medium' | 'high';
}

export interface ContentItem {
  id: string;
  title: string;
  script: string;
  imageUrl?: string;
  status: 'ideas' | 'script' | 'thumbnail' | 'filming' | 'published';
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  type: 'task' | 'cron' | 'event';
  agent?: string;
  description?: string;
  recurring?: string;
}

export interface MemoryFile {
  name: string;
  path: string;
  content: string;
  lastModified: string;
  size: number;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  model: string;
  status: 'working' | 'idle' | 'offline';
  workspace: string;
  avatar: string;
  color: string;
  description: string;
}

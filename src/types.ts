export interface Task {
  id: number;
  text: string;
  completed: boolean;
  createdAt: string; // ISO date string, exactly as stored in tasks.json
}

import { Router, Request, Response } from 'express';
import { createProject, getProjectsByUserId, updateProject, deleteProject } from '../database/repositories/videoProjectRepository.js';

export const projectsRouter = Router();

projectsRouter.get('/:userId', (req: Request, res: Response) => {
  const projects = getProjectsByUserId(req.params.userId as string);
  res.json({ success: true, projects: projects.map(p => ({ ...p, clips: JSON.parse(p.clips) })) });
});

projectsRouter.post('/', (req: Request, res: Response) => {
  const { userId, name, clips } = req.body;
  if (!userId) { res.status(400).json({ error: 'Missing userId' }); return; }
  const id = crypto.randomUUID();
  const project = createProject({ id, user_id: userId as string, name, clips });
  res.status(201).json({ success: true, project: { ...project, clips: JSON.parse(project.clips) } });
});

projectsRouter.put('/:id', (req: Request, res: Response) => {
  const { name, clips } = req.body;
  updateProject(req.params.id as string, { name, clips });
  res.json({ success: true, message: 'Project updated.' });
});

projectsRouter.delete('/:id', (req: Request, res: Response) => {
  deleteProject(req.params.id as string);
  res.json({ success: true, message: 'Project deleted.' });
});
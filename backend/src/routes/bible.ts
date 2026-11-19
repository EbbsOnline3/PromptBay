import { Router, Request, Response } from 'express';
import { createCharacter, getCharactersByUserId, updateCharacter, deleteCharacter } from '../database/repositories/bibleCharacterRepository.js';
import { createLocation, getLocationsByUserId, updateLocation, deleteLocation } from '../database/repositories/bibleLocationRepository.js';
import { createProp, getPropsByUserId, updateProp, deleteProp } from '../database/repositories/biblePropRepository.js';

export const bibleRouter = Router();

// ==================== CHARACTERS ====================

bibleRouter.get('/characters/:userId', (req: Request, res: Response) => {
  const characters = getCharactersByUserId(req.params.userId as string);
  res.json({ success: true, characters });
});

bibleRouter.post('/characters', (req: Request, res: Response) => {
  const { userId, name, description, outfit_blocks, seed, reference_image } = req.body;
  if (!userId) { res.status(400).json({ error: 'Missing userId' }); return; }
  const id = crypto.randomUUID();
  const character = createCharacter({ id, user_id: userId as string, name, description, outfit_blocks, seed, reference_image });
  res.status(201).json({ success: true, character });
});

bibleRouter.put('/characters/:id', (req: Request, res: Response) => {
  updateCharacter(req.params.id as string, req.body);
  res.json({ success: true, message: 'Character updated.' });
});

bibleRouter.delete('/characters/:id', (req: Request, res: Response) => {
  deleteCharacter(req.params.id as string);
  res.json({ success: true, message: 'Character deleted.' });
});

// ==================== LOCATIONS ====================

bibleRouter.get('/locations/:userId', (req: Request, res: Response) => {
  const locations = getLocationsByUserId(req.params.userId as string);
  res.json({ success: true, locations });
});

bibleRouter.post('/locations', (req: Request, res: Response) => {
  const { userId, name, dimensions, wall_color, floor_type, lighting_conditions, fixed_props, atmosphere_description, camera_blocking_zones } = req.body;
  if (!userId) { res.status(400).json({ error: 'Missing userId' }); return; }
  const id = crypto.randomUUID();
  const location = createLocation({ id, user_id: userId as string, name, dimensions, wall_color, floor_type, lighting_conditions, fixed_props, atmosphere_description, camera_blocking_zones });
  res.status(201).json({ success: true, location });
});

bibleRouter.put('/locations/:id', (req: Request, res: Response) => {
  updateLocation(req.params.id as string, req.body);
  res.json({ success: true, message: 'Location updated.' });
});

bibleRouter.delete('/locations/:id', (req: Request, res: Response) => {
  deleteLocation(req.params.id as string);
  res.json({ success: true, message: 'Location deleted.' });
});

// ==================== PROPS ====================

bibleRouter.get('/props/:userId', (req: Request, res: Response) => {
  const props = getPropsByUserId(req.params.userId as string);
  res.json({ success: true, props });
});

bibleRouter.post('/props', (req: Request, res: Response) => {
  const { userId, name, description, owner_character_id, significance, appearance_in_scenes } = req.body;
  if (!userId) { res.status(400).json({ error: 'Missing userId' }); return; }
  const id = crypto.randomUUID();
  const prop = createProp({ id, user_id: userId as string, name, description, owner_character_id, significance, appearance_in_scenes });
  res.status(201).json({ success: true, prop });
});

bibleRouter.put('/props/:id', (req: Request, res: Response) => {
  updateProp(req.params.id as string, req.body);
  res.json({ success: true, message: 'Prop updated.' });
});

bibleRouter.delete('/props/:id', (req: Request, res: Response) => {
  deleteProp(req.params.id as string);
  res.json({ success: true, message: 'Prop deleted.' });
});
import {
  AppWindow, BrainCircuit, Cloud, Database, FileOutput, FileSearch, Files, History, KeyRound,
  LucideIcon, MessageSquare, Network, Package, Table2, Users, Wrench,
} from 'lucide-react';
import { Place } from '../../data/data_attack_paths';

export const PLACE_ICONS: Record<Place, LucideIcon> = {
  input: MessageSquare, content: Files, app: AppWindow, model: BrainCircuit, output: FileOutput, people: Users,
  retrieval: FileSearch, memory: History, access: KeyRound, agents: Network, tools: Wrench, data: Database,
  training: Table2, supply: Package, infra: Cloud,
};

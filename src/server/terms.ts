import { GLOSSARY } from '../data/data_start';

export const TERMS = GLOSSARY.map(({ term, means }) => ({ term, means }));

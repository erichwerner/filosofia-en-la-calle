export interface TerminoGlosario {
  term: string;
  title: string;
  category: string;
  description: string;
  deepDive: string;
  imageUrl?: string;
  youtubeId?: string;
}

export interface ChapterNode {
  id: string;
  title: string;
  challenge: string;
  context: string;
  fullText?: string;
  asalto1?: string;
  asalto2?: string;
  glosario?: TerminoGlosario[];
}
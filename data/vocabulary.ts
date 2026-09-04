export interface RawVocabEntry {
  id?:          number;
  word:         string;
  meaning:      string;
  level:        string;
  pos:          string;
  ipa:          string;
  example:      string;
  example_ja:   string;
  synonyms:     string[];
  frequency:    number;
  collocations: string[];
  topic:        string;
  note:         string;
}

import rawData from './vocabulary-data.json';
export const RAW_VOCAB = rawData as unknown as RawVocabEntry[];

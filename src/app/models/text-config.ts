// src/app/models/text-config.ts
export interface TextConfig {
  text: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: 'start' | 'middle' | 'end';
  borderEnabled: boolean;
  borderColor: string;
  borderWidth: number;
}

// This interface defines the shape of an extraction history object
export interface IExtraction {
  id?: number;
  user_id: number;
  imagePath: string;
  extractedText: string;
  createdAt?: Date;
}
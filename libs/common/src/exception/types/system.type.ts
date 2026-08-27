import { ValidationError } from 'class-validator';
import { ErrorPayload } from '../dto';

export type ProcessException = {
  payload: ErrorPayload;
};

export type ValidationResponse = {
  message: string[] | ValidationError[];
};

import _ from 'lodash';
import { customAlphabet } from 'nanoid';
import slugify from 'slugify';

const ALPHA = 'abcdefghijklmnopqrstuvwxyz';

export function makeBaseSlug(name: string): string {
  return slugify(name, {
    lower: true,
    strict: true,
    trim: true,
    remove: /[*+~.()'"!:@]/g,
  });
}

export function slugGenerate({ name, suffix = 0 }: { name: string; suffix?: number }): string {
  const base = makeBaseSlug(_.deburr(name));
  const generatedSuffix = customAlphabet(ALPHA, suffix);
  return suffix > 0 ? `${base}-${generatedSuffix()}` : base;
}

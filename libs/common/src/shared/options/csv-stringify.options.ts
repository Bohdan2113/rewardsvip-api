import csv from 'csv/sync';
import { DateTime } from 'luxon';

const FORMULA_LEADING_CHARACTER = /^[\t\r\n ]*[=+\-@]/;

function escapeCsvFormula(value: string): string {
  return FORMULA_LEADING_CHARACTER.test(value) ? `'${value}` : value;
}

export const CsvStringifyOptions: csv.stringifier.Options = {
  bom: true,
  header: true,
  delimiter: ',',
  quoted_string: true,
  record_delimiter: 'windows',

  cast: {
    boolean: (value) => (value ? '✓' : '✗'),
    date: (value) => DateTime.fromJSDate(value).toString(),
    string: (value) => escapeCsvFormula(value),
  },
};

import { isInput } from 'dmn-js-shared/lib/util/ModelUtil';

/**
 * Parse input/output entry string to unary tests and type of unary tests.
 *
 * Example:
 *
 * not("foo", "bar")
 *
 * returns
 *
 * {
 *   type: 'negation',
 *   values: [ "foo", "bar, baz" ]
 * }
 *
 * @param {string} string - Input/Output entry as string e.g. "foo", "bar".
 */
export function parseString(string) {

  // empty string or no string at all
  if (!string || isEmptyString(string.trim())) {
    return {
      type: 'disjunction',
      values: []
    };
  }

  // disjunction
  let values = string.split(',');

  const result = {
    type: 'disjunction',
    values: []
  };

  let openString = '';

  values.forEach(value => {
    openString += value;

    if (/^"[^"]*"$/.test(openString.trim())) {
      result.values.push(openString.trim());

      openString = '';
    } else {
      openString += ',';
    }
  });

  if (!openString) {
    return result;
  }

  // negation
  result.type = 'negation';
  result.values = [];

  openString = '';

  const matches = string.match(/^\s*not\((.*)\)\s*$/);

  if (matches) {
    values = matches[1].split(',');

    values.forEach(value => {
      openString += value;

      if (/^"[^"]*"$/.test(openString.trim())) {
        result.values.push(openString.trim());

        openString = '';
      } else {
        openString += ',';
      }
    });

    if (!openString) {
      return result;
    }
  }
}

// TODO(philippfromme): seperate when refactoring component
export function getInputOrOutputValues(inputOrOutput) {
  const inputOrOutputValues =
    isInput(inputOrOutput) ?
      inputOrOutput.inputValues :
      inputOrOutput.outputValues;

  if (!inputOrOutputValues || isEmptyString(inputOrOutputValues.text)) {
    return [];
  } else {
    return splitValues(inputOrOutputValues.text);
  }
}

/**
 * Split comma-separated values, ignoring commas inside of strings.
 *
 * @param {string} text - e.g. "foo", "bar, baz"
 *
 * @return {string[]}
 */
function splitValues(text) {
  let values = [],
      start = 0,
      inString = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (char === '"') {
      inString = !inString;
    } else if (char === '\\' && inString) {

      // skip escaped character
      i++;
    } else if (char === ',' && !inString) {
      values.push(text.slice(start, i));

      start = i + 1;
    }
  }

  const rest = text.slice(start);

  // split at every comma if string is not closed
  values = values.concat(inString ? rest.split(',') : rest);

  return values.map(value => value.trim());
}

function isEmptyString(string) {
  return string === '';
}
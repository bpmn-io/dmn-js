import { is } from 'dmn-js-shared/lib/util/ModelUtil';

export default class BoxedContextVariableProvider {
  static $inject = [ 'injector' ];

  constructor(injector) {
    const variableResolver = injector.get('variableResolver', false);

    if (variableResolver) {
      variableResolver.registerProvider(this);
    }
  }

  getVariables(variables, element) {
    const contextVariables = getContextVariables(element);

    // entries shadow variables of the same name
    const names = new Set(contextVariables.map(variable => variable.name));

    return [
      ...variables.filter(variable => !names.has(variable.name)),
      ...contextVariables
    ];
  }
}


// helpers //////////////////////

// innermost first
function getContextVariables(element) {
  const variables = [];
  const names = new Set();

  for (let current = element; current; current = current.$parent) {
    const context = current.$parent;

    if (!is(current, 'dmn:ContextEntry') || !is(context, 'dmn:Context')) {
      continue;
    }

    const entries = context.get('contextEntry');
    const preceding = entries.slice(0, entries.indexOf(current));

    for (const entry of preceding.reverse()) {
      const variable = toVariable(entry);

      if (variable && !names.has(variable.name)) {
        names.add(variable.name);
        variables.push(variable);
      }
    }
  }

  return variables;
}

function toVariable(entry) {
  const informationItem = entry.get('variable');
  const name = informationItem && informationItem.get('name');

  if (!name) {
    return;
  }

  const variable = {
    name,
    origin: informationItem
  };

  const typeRef = informationItem.get('typeRef');

  if (typeRef) {
    variable.detail = typeRef;
  }

  const entries = getContextEntryVariables(entry.get('value'));

  if (entries) {
    variable.entries = entries;
  }

  return variable;
}

// a context with a result entry evaluates to its result
function getContextEntryVariables(value) {
  if (!is(value, 'dmn:Context')) {
    return;
  }

  const entries = value.get('contextEntry');
  const lastEntry = entries[entries.length - 1];

  if (lastEntry && !lastEntry.get('variable')) {
    return getContextEntryVariables(lastEntry.get('value'));
  }

  return entries.map(toVariable).filter(Boolean);
}

import Select from 'dmn-js-shared/lib/components/Select';

const LABELS = {
  'dmn:LiteralExpression': 'Literal expression',
  'dmn:Context': 'Context',
  'dmn:FunctionDefinition': 'Function definition'
};

/**
 * Lets the user pick the type of expression to create.
 *
 * @example
 *
 * <ExpressionTypeSelect types={ [ 'dmn:LiteralExpression' ] } onChange={ create } />
 */
export function ExpressionTypeSelect({ className, types, onChange }, { injector }) {
  const translate = injector.get('translate');

  const options = types.map(value => ({
    value,
    label: translate(LABELS[value])
  }));

  return (
    <div className={ className }>
      <span className="expression-type-select">
        <Select
          label={ translate('Select expression type') }
          value=""
          options={ [ { value: '', label: translate('<none>') }, ...options ] }
          onChange={ type => type && onChange(type) }
        />
        <span className="expression-type-select-icon dmn-icon-down" />
      </span>
    </div>
  );
}

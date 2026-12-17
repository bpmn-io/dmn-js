import inherits from 'inherits-browser';

import CommandInterceptor from 'diagram-js/lib/command/CommandInterceptor';

import { forEach } from 'min-dash';

import { isParent } from '../../rules/DrdRules';


/**
 * Removes connections between elements and their parent, e.g. a requirement
 * between a decision service and a decision moved into it.
 */
export default function RemoveConnectionBehavior(injector, modeling) {
  injector.invoke(CommandInterceptor, this);

  this.postExecuted('elements.move', function(context) {
    forEach(context.closure.allConnections, function(connection) {
      var source = connection.source,
          target = connection.target;

      if (isParent(source, target) || isParent(target, source)) {
        modeling.removeConnection(connection);
      }
    });
  }, true);
}

inherits(RemoveConnectionBehavior, CommandInterceptor);

RemoveConnectionBehavior.$inject = [
  'injector',
  'modeling'
];

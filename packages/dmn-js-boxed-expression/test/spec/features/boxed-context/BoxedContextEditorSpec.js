import { expect } from 'chai';
import * as sinon from 'sinon';

import { bootstrapModeler, inject } from 'test/helper';

import {
  triggerChangeEvent,
  triggerClick,
  triggerInputEvent,
  triggerKeyEvent,
  triggerMouseEvent
} from 'dmn-js-shared/test/util/EventUtil';

import boxedContextXML from './boxed-context.dmn';


describe('BoxedContextEditor', function() {

  beforeEach(bootstrapModeler(boxedContextXML, { debounceInput: false }));

  let context, temperatureEntry, nestedEntry, nestedContext;

  beforeEach(inject(function(viewer) {
    context = viewer.getRootElement().get('decisionLogic');

    [ temperatureEntry, nestedEntry ] = context.get('contextEntry');

    nestedContext = nestedEntry.get('value');
  }));


  describe('#addEntry', function() {

    it('should add entry with empty literal expression', inject(function(boxedContext) {

      // when
      boxedContext.addEntry(context);

      // then
      const entry = boxedContext.getEntries(context)[2];
      const value = boxedContext.getValue(entry);

      expect(entry.$parent).to.equal(context);
      expect(entry.get('variable').$parent).to.equal(entry);
      expect(value.$type).to.eql('dmn:LiteralExpression');
      expect(value.$parent).to.equal(entry);
      expect(boxedContext.isTypePending(entry)).to.be.true;
    }));


    it('should add entry before result', inject(function(boxedContext) {

      // given
      const resultEntry = boxedContext.getResultEntry(nestedContext);

      // when
      boxedContext.addEntry(nestedContext);

      // then
      const entries = boxedContext.getEntries(nestedContext);

      expect(entries).to.have.lengthOf(3);
      expect(entries[2]).to.equal(resultEntry);
    }));


    it('should add entry at index', inject(function(boxedContext) {

      // when
      boxedContext.addEntry(context, 1);

      // then
      const entries = boxedContext.getEntries(context);

      expect(entries[0]).to.equal(temperatureEntry);
      expect(entries[2]).to.equal(nestedEntry);
    }));


    it('should add entry at most before result', inject(function(boxedContext) {

      // given
      const resultEntry = boxedContext.getResultEntry(nestedContext);

      // when
      boxedContext.addEntry(nestedContext, 5);

      // then
      expect(boxedContext.getEntries(nestedContext)[2]).to.equal(resultEntry);
    }));


    it('should undo', inject(function(boxedContext, commandStack) {

      // given
      boxedContext.addEntry(context);

      // when
      commandStack.undo();

      // then
      expect(boxedContext.getEntries(context)).to.have.lengthOf(2);
    }));

  });


  describe('#addResult', function() {

    it('should add result', inject(function(boxedContext) {

      // when
      boxedContext.addResult(context, 'dmn:LiteralExpression');

      // then
      const resultEntry = boxedContext.getResultEntry(context);

      expect(boxedContext.getEntries(context)).to.have.lengthOf(3);
      expect(resultEntry.get('variable')).not.to.exist;
      expect(boxedContext.getValue(resultEntry).$type).to.eql('dmn:LiteralExpression');
    }));


    it('should add context result with entry', inject(function(boxedContext) {

      // when
      boxedContext.addResult(context, 'dmn:Context');

      // then
      const value = boxedContext.getValue(boxedContext.getResultEntry(context));

      expect(value.$type).to.eql('dmn:Context');
      expect(boxedContext.getEntries(value)).to.have.lengthOf(1);
    }));


    it('should undo in one step', inject(function(boxedContext, commandStack) {

      // given
      boxedContext.addResult(context, 'dmn:Context');

      // when
      commandStack.undo();

      // then
      expect(boxedContext.getEntries(context)).to.eql([ temperatureEntry, nestedEntry ]);
    }));

  });


  describe('new context', function() {

    it('should start with entry, without result', inject(function(boxedContext) {

      // when
      boxedContext.changeType(temperatureEntry, 'dmn:Context');

      // then
      const newContext = boxedContext.getValue(temperatureEntry);
      const [ entry ] = boxedContext.getEntries(newContext);

      expect(boxedContext.getEntries(newContext)).to.have.lengthOf(1);
      expect(boxedContext.isTypePending(entry)).to.be.true;
      expect(boxedContext.getResultEntry(newContext)).not.to.exist;
    }));


    it('should start new element logic with entry', inject(
      function(viewer, injector, elementLogic, dmnFactory) {

        // given
        const decision = viewer.getRootElement();

        // when
        elementLogic.setLogic(decision, dmnFactory.create('dmn:Context'));

        // then
        const boxedContext = injector.get('boxedContext');

        expect(boxedContext.getEntries(decision.get('decisionLogic'))).to.have.lengthOf(1);
      }
    ));


    it('should undo together with entry', inject(function(boxedContext, commandStack) {

      // given
      boxedContext.changeType(temperatureEntry, 'dmn:Context');

      // when
      commandStack.undo();

      // then
      expect(boxedContext.getValue(temperatureEntry)).to.have.property('text', '21');
    }));

  });


  describe('#moveEntry', function() {

    it('should move entry', inject(function(boxedContext) {

      // when
      boxedContext.moveEntry(context, temperatureEntry, 1);

      // then
      expect(boxedContext.getEntries(context)).to.eql([ nestedEntry, temperatureEntry ]);
    }));


    it('should keep result last', inject(function(boxedContext) {

      // given
      const [ innerEntry, resultEntry ] = boxedContext.getEntries(nestedContext);

      // when
      boxedContext.moveEntry(nestedContext, innerEntry, 1);

      // then
      expect(boxedContext.getEntries(nestedContext)).to.eql([ innerEntry, resultEntry ]);
    }));


    it('should undo', inject(function(boxedContext, commandStack) {

      // given
      boxedContext.moveEntry(context, temperatureEntry, 1);

      // when
      commandStack.undo();

      // then
      expect(boxedContext.getEntries(context)).to.eql([ temperatureEntry, nestedEntry ]);
    }));

  });


  describe('#removeEntry', function() {

    it('should remove entry', inject(function(boxedContext) {

      // when
      boxedContext.removeEntry(context, temperatureEntry);

      // then
      expect(boxedContext.getEntries(context)).to.eql([ nestedEntry ]);
    }));


    it('should undo', inject(function(boxedContext, commandStack) {

      // given
      boxedContext.removeEntry(context, temperatureEntry);

      // when
      commandStack.undo();

      // then
      expect(boxedContext.getEntries(context)).to.eql([ temperatureEntry, nestedEntry ]);
    }));

  });


  describe('#updateName', function() {

    it('should update name', inject(function(boxedContext) {

      // when
      boxedContext.updateName(temperatureEntry, 'humidity');

      // then
      expect(boxedContext.getName(temperatureEntry)).to.eql('humidity');
    }));


    it('should undo', inject(function(boxedContext, commandStack) {

      // given
      boxedContext.updateName(temperatureEntry, 'humidity');

      // when
      commandStack.undo();

      // then
      expect(boxedContext.getName(temperatureEntry)).to.eql('temperature');
    }));

  });


  describe('#updateType', function() {

    it('should update type', inject(function(boxedContext) {

      // when
      boxedContext.updateType(temperatureEntry, 'boolean');

      // then
      expect(boxedContext.getType(temperatureEntry)).to.eql('boolean');
    }));


    it('should remove type if empty', inject(function(boxedContext) {

      // when
      boxedContext.updateType(temperatureEntry, '');

      // then
      expect(temperatureEntry.get('variable').get('typeRef')).not.to.exist;
    }));

  });


  describe('#changeType', function() {

    it('should replace expression', inject(function(boxedContext) {

      // when
      boxedContext.changeType(temperatureEntry, 'dmn:Context');

      // then
      const value = boxedContext.getValue(temperatureEntry);

      expect(value.$type).to.eql('dmn:Context');
      expect(value.$parent).to.equal(temperatureEntry);
    }));


    it('should keep expression of same type', inject(function(boxedContext) {

      // given
      const value = boxedContext.getValue(temperatureEntry);

      // when
      boxedContext.changeType(temperatureEntry, 'dmn:LiteralExpression');

      // then
      expect(boxedContext.getValue(temperatureEntry)).to.equal(value);
    }));


    it('should resolve pending type of new entry', inject(function(boxedContext) {

      // given
      boxedContext.addEntry(context);

      const entry = boxedContext.getEntries(context)[2];
      const value = boxedContext.getValue(entry);

      // when
      boxedContext.changeType(entry, 'dmn:LiteralExpression');

      // then
      expect(boxedContext.isTypePending(entry)).to.be.false;
      expect(boxedContext.getValue(entry)).to.equal(value);
    }));


    it('should undo', inject(function(boxedContext, commandStack) {

      // given
      boxedContext.changeType(temperatureEntry, 'dmn:Context');

      // when
      commandStack.undo();

      // then
      expect(boxedContext.getValue(temperatureEntry)).to.have.property('text', '21');
    }));

  });


  describe('variables', function() {

    it('should provide preceding entries', inject(function(variableResolver) {

      // when
      const names = getVariableNames(variableResolver, nestedContext);

      // then
      expect(names).to.include('temperature');
      expect(names).not.to.include('nested');
    }));


    it('should provide entries of enclosing contexts', inject(function(variableResolver) {

      // given
      const resultValue = nestedContext.get('contextEntry')[1].get('value');

      // when
      const names = getVariableNames(variableResolver, resultValue);

      // then
      expect(names).to.include.members([ 'temperature', 'inner' ]);
    }));


    it('should provide entries of nested context', inject(
      function(boxedContext, variableResolver) {

        // given
        boxedContext.removeEntry(nestedContext, boxedContext.getResultEntry(nestedContext));
        boxedContext.addResult(context);

        // when
        const nested = getResultVariable(boxedContext, variableResolver, context, 'nested');

        // then
        expect(nested.entries.map(entry => entry.name)).to.eql([ 'inner' ]);
      }
    ));


    it('should NOT provide entries of nested context with result', inject(
      function(boxedContext, variableResolver) {

        // given
        boxedContext.addResult(context);

        // when
        const nested = getResultVariable(boxedContext, variableResolver, context, 'nested');

        // then
        expect(nested).to.exist;
        expect(nested.entries).not.to.exist;
      }
    ));


    it('should provide entries of nested context result', inject(
      function(boxedContext, variableResolver) {

        // given
        const nestedResultEntry = boxedContext.getResultEntry(nestedContext);

        boxedContext.changeType(nestedResultEntry, 'dmn:Context');
        boxedContext.updateName(
          boxedContext.getEntries(boxedContext.getValue(nestedResultEntry))[0],
          'deep'
        );

        boxedContext.addResult(context);

        // when
        const nested = getResultVariable(boxedContext, variableResolver, context, 'nested');

        // then
        expect(nested.entries.map(entry => entry.name)).to.eql([ 'deep' ]);
      }
    ));

  });


  describe('rendering', function() {

    it('should render entry type', inject(function(renderer) {

      // when
      const type = getRows(renderer)[0].querySelector('.boxed-context-entry-type');

      // then
      expect(type.textContent).to.eql('number');
    }));


    it('should open entry editor on double click', inject(function(renderer) {

      // when
      triggerMouseEvent(getNameCell(getRows(renderer)[0]), 'dblclick');

      // then
      expect(getEntryEditor(renderer)).to.exist;
    }));


    it('should edit entry name', inject(function(renderer, boxedContext) {

      // given
      triggerMouseEvent(getNameCell(getRows(renderer)[0]), 'dblclick');

      // when
      triggerInputEvent(getEntryEditor(renderer).querySelector('.ref-entry-name input'), 'humidity');

      // then
      expect(boxedContext.getName(temperatureEntry)).to.eql('humidity');
    }));


    it('should NOT apply duplicate entry name', inject(function(renderer, boxedContext) {

      // given
      triggerMouseEvent(getNameCell(getRows(renderer)[0]), 'dblclick');

      // when
      triggerInputEvent(getEntryEditor(renderer).querySelector('.ref-entry-name input'), 'nested');

      // then
      expect(getEntryEditor(renderer).querySelector('.dms-validation-warning').textContent)
        .to.eql('Entry name must be unique in this context.');
      expect(boxedContext.getName(temperatureEntry)).to.eql('temperature');
    }));


    it('should edit entry type', inject(function(renderer, boxedContext) {

      // given
      triggerMouseEvent(getNameCell(getRows(renderer)[0]), 'dblclick');

      // when
      triggerInputEvent(getEntryEditor(renderer).querySelector('.type-ref-edit-select input'), 'boolean');

      // then
      expect(boxedContext.getType(temperatureEntry)).to.eql('boolean');
    }));


    it('should update variables of subsequent entries on rename', inject(
      function(boxedContext, variableResolver) {

        // given
        const getVariables = sinon.spy(variableResolver, 'getVariables');

        // when
        boxedContext.updateName(temperatureEntry, 'humidity');

        // then
        // the nested context re-renders with the renamed entry
        const nestedValue = nestedContext.get('contextEntry')[0].get('value');

        const call = getVariables.getCalls().find(call => call.args[0] === nestedValue);

        expect(call).to.exist;
        expect(call.returnValue.map(variable => variable.name)).to.include('humidity');
      }
    ));


    it('should render result as last row', inject(function(renderer) {

      // when
      const rows = getRows(renderer, getNestedTable(renderer));
      const resultRow = rows[rows.length - 1];

      // then
      expect(resultRow.classList.contains('boxed-context-result')).to.be.true;
      expect(resultRow.querySelector('.boxed-context-result-label').textContent).to.eql('Result');
      expect(resultRow.querySelector('.boxed-context-entry-name-text')).not.to.exist;
    }));


    it('should NOT open entry editor for result', inject(function(renderer) {

      // given
      const rows = getRows(renderer, getNestedTable(renderer));

      // when
      triggerMouseEvent(getNameCell(rows[rows.length - 1]), 'dblclick');

      // then
      expect(getEntryEditor(renderer)).not.to.exist;
    }));


    it('should add entry', inject(function(renderer, boxedContext) {

      // given
      const rows = getRows(renderer, getNestedTable(renderer));
      const resultRow = rows[rows.length - 1];

      // when
      triggerClick(resultRow.querySelector('.boxed-context-add-entry'));

      // then
      expect(boxedContext.getEntries(nestedContext)).to.have.lengthOf(3);
    }));


    it('should add entry to context without result', inject(function(renderer, boxedContext) {

      // given
      const rows = getRows(renderer);

      // when
      triggerClick(rows[rows.length - 1].querySelector('.boxed-context-add-entry'));

      // then
      const entries = boxedContext.getEntries(context);

      expect(entries).to.have.lengthOf(3);
      expect(entries[1]).to.equal(nestedEntry);
    }));


    describe('result row', function() {

      function getResultRow(renderer) {
        const rows = getRows(renderer);

        return rows[rows.length - 1];
      }


      it('should render for context without result', inject(function(renderer, boxedContext) {

        // when
        const resultRow = getResultRow(renderer);

        // then
        expect(resultRow.classList.contains('boxed-context-result')).to.be.true;
        expect(getTypeSelect(resultRow).value).to.eql('');

        // not part of the model until implemented
        expect(boxedContext.getResultEntry(context)).not.to.exist;
      }));


      it('should add result once type is picked', inject(function(renderer, boxedContext) {

        // when
        triggerChangeEvent(getTypeSelect(getResultRow(renderer)), 'dmn:LiteralExpression');

        // then
        const resultEntry = boxedContext.getResultEntry(context);

        expect(boxedContext.getValue(resultEntry).$type).to.eql('dmn:LiteralExpression');
        expect(getResultRow(renderer).querySelector('.literal-expression')).to.exist;
      }));

    });


    describe('entry menu', function() {

      function openEntryMenu(row) {
        triggerMouseEvent(getNameCell(row), 'contextmenu');
      }

      function getMenuEntries(renderer, className) {
        return renderer.getContainer().querySelectorAll(`.context-menu .${ className }`);
      }


      it('should open on right click', inject(function(renderer) {

        // when
        openEntryMenu(getRows(renderer)[0]);

        // then
        expect(renderer.getContainer().querySelector('.context-menu [role="menu"]')).to.exist;
      }));


      it('should open from expression', inject(function(renderer, boxedContext) {

        // given
        // context menu key pressed in the expression editor
        triggerMouseEvent(getExpression(getRows(renderer)[0]), 'contextmenu');

        // when
        triggerClick(getMenuEntries(renderer, 'context-menu-entry-remove-entry')[0]);

        // then
        expect(boxedContext.getEntries(context)).to.eql([ nestedEntry ]);
      }));


      it('should open for entry of nested context', inject(function(renderer, boxedContext) {

        // given
        const nestedRow = getRows(renderer, getNestedTable(renderer))[0];

        triggerMouseEvent(getExpression(nestedRow), 'contextmenu');

        // when
        triggerClick(getMenuEntries(renderer, 'context-menu-entry-remove-entry')[0]);

        // then
        expect(boxedContext.getEntries(nestedContext)).to.have.lengthOf(1);
        expect(boxedContext.getEntries(context)).to.have.lengthOf(2);
      }));


      it('should offer to change type', inject(function(renderer) {

        // when
        openEntryMenu(getNestedRow(renderer));

        // then
        const entries = getMenuEntries(renderer, 'context-menu-entry-change-type');

        expect(Array.from(entries, entry => entry.textContent)).to.eql([
          'Change to literal expression',
          'Change to context'
        ]);
        expect(entries[1].classList.contains('disabled')).to.be.true;
      }));


      it('should change type', inject(function(renderer, boxedContext) {

        // given
        openEntryMenu(getNestedRow(renderer));

        // when
        triggerClick(getMenuEntries(renderer, 'context-menu-entry-change-type')[0]);

        // then
        expect(boxedContext.getValue(nestedEntry).$type).to.eql('dmn:LiteralExpression');
        expect(getNestedRow(renderer).querySelector('.literal-expression')).to.exist;
      }));


      it('should keep type of new entry', inject(function(renderer, boxedContext) {

        // given
        boxedContext.addEntry(context);

        openEntryMenu(getLastRow(renderer));

        // when
        triggerClick(getMenuEntries(renderer, 'context-menu-entry-change-type')[0]);

        // then
        const row = getLastRow(renderer);

        expect(getTypeSelect(row)).not.to.exist;
        expect(row.querySelector('.literal-expression')).to.exist;
      }));


      it('should trigger entry with keyboard', inject(function(renderer, boxedContext) {

        // given
        openEntryMenu(getRows(renderer)[0]);

        const menu = renderer.getContainer().querySelector('.context-menu [role="menu"]');

        // when
        // first entry, "Change to literal expression", is disabled
        triggerKeyEvent(menu, 'keydown', { key: 'ArrowDown' });
        triggerKeyEvent(menu, 'keydown', { key: 'Enter' });

        // then
        expect(boxedContext.getValue(temperatureEntry).$type).to.eql('dmn:Context');
      }));


      it('should add entry above', inject(function(renderer, boxedContext) {

        // given
        openEntryMenu(getRows(renderer)[0]);

        // when
        triggerClick(getMenuEntries(renderer, 'context-menu-entry-add-entry-above')[0]);

        // then
        const entries = boxedContext.getEntries(context);

        expect(entries).to.have.lengthOf(3);
        expect(entries[1]).to.equal(temperatureEntry);
      }));


      it('should add entry below', inject(function(renderer, boxedContext) {

        // given
        openEntryMenu(getRows(renderer)[0]);

        // when
        triggerClick(getMenuEntries(renderer, 'context-menu-entry-add-entry-below')[0]);

        // then
        const entries = boxedContext.getEntries(context);

        expect(entries).to.have.lengthOf(3);
        expect(entries[0]).to.equal(temperatureEntry);
        expect(entries[2]).to.equal(nestedEntry);
      }));


      it('should remove entry', inject(function(renderer, boxedContext) {

        // given
        openEntryMenu(getRows(renderer)[0]);

        // when
        triggerClick(getMenuEntries(renderer, 'context-menu-entry-remove-entry')[0]);

        // then
        expect(boxedContext.getEntries(context)).to.eql([ nestedEntry ]);
      }));


      describe('result row', function() {

        function getNestedResultRow(renderer) {
          const nestedRows = getRows(renderer, getNestedTable(renderer));

          return nestedRows[nestedRows.length - 1];
        }


        it('should offer to change type and add entry above', inject(function(renderer) {

          // when
          openEntryMenu(getNestedResultRow(renderer));

          // then
          const changeTypeEntries = getMenuEntries(renderer, 'context-menu-entry-change-type');

          expect(changeTypeEntries).to.have.lengthOf(2);
          expect(changeTypeEntries[0].classList.contains('disabled')).to.be.true;
          expect(getMenuEntries(renderer, 'context-menu-entry-add-entry-above')).to.have.lengthOf(1);
          expect(getMenuEntries(renderer, 'context-menu-entry-add-entry-below')).to.be.empty;
          expect(getMenuEntries(renderer, 'context-menu-entry-remove-entry')).to.be.empty;
        }));


        it('should change type', inject(function(renderer, boxedContext) {

          // given
          const resultEntry = boxedContext.getResultEntry(nestedContext);

          openEntryMenu(getNestedResultRow(renderer));

          // when
          triggerClick(getMenuEntries(renderer, 'context-menu-entry-change-type')[1]);

          // then
          expect(boxedContext.getResultEntry(nestedContext)).to.equal(resultEntry);
          expect(boxedContext.getValue(resultEntry).$type).to.eql('dmn:Context');
        }));


        it('should add result of type', inject(function(renderer, boxedContext) {

          // given
          openEntryMenu(getLastRow(renderer));

          // when
          triggerClick(getMenuEntries(renderer, 'context-menu-entry-change-type')[1]);

          // then
          const resultEntry = boxedContext.getResultEntry(context);

          expect(resultEntry).to.exist;
          expect(boxedContext.getValue(resultEntry).$type).to.eql('dmn:Context');
        }));


        it('should add entry above result', inject(function(renderer, boxedContext) {

          // given
          openEntryMenu(getLastRow(renderer));

          // when
          triggerClick(getMenuEntries(renderer, 'context-menu-entry-add-entry-above')[0]);

          // then
          const entries = boxedContext.getEntries(context);

          expect(entries).to.have.lengthOf(3);
          expect(entries[0]).to.equal(temperatureEntry);
          expect(entries[1]).to.equal(nestedEntry);
          expect(boxedContext.getResultEntry(context)).not.to.exist;
        }));

      });

    });


    describe('drag and drop', function() {

      function startDrag(row) {
        triggerDragEvent(row.querySelector(':scope > .boxed-context-entry-name > .boxed-context-entry-drag'), 'dragstart');
      }

      /**
       * @param {Element} row
       * @param {'top'|'bottom'} position half of the row to drop on
       */
      function dropOn(row, position) {
        const { top, bottom } = row.getBoundingClientRect();
        const clientY = position === 'top' ? top + 1 : bottom - 1;

        const isAllowed = !triggerDragEvent(row, 'dragover', clientY);

        triggerDragEvent(row, 'drop', clientY);

        return isAllowed;
      }


      it('should move entry below', inject(function(renderer, boxedContext) {

        // given
        const [ temperatureRow, nestedRow ] = getRows(renderer);

        startDrag(temperatureRow);

        // when
        dropOn(nestedRow, 'bottom');

        // then
        expect(boxedContext.getEntries(context)).to.eql([ nestedEntry, temperatureEntry ]);
      }));


      it('should move entry above', inject(function(renderer, boxedContext) {

        // given
        const [ temperatureRow, nestedRow ] = getRows(renderer);

        startDrag(nestedRow);

        // when
        dropOn(temperatureRow, 'top');

        // then
        expect(boxedContext.getEntries(context)).to.eql([ nestedEntry, temperatureEntry ]);
      }));


      it('should keep result last', inject(function(renderer, boxedContext) {

        // given
        boxedContext.addEntry(nestedContext);

        const [ innerEntry, newEntry, resultEntry ] = boxedContext.getEntries(nestedContext);
        const nestedRows = getRows(renderer, getNestedTable(renderer));

        startDrag(nestedRows[0]);

        // when
        dropOn(nestedRows[2], 'bottom');

        // then
        expect(boxedContext.getEntries(nestedContext)).to.eql([ newEntry, innerEntry, resultEntry ]);
      }));


      it('should NOT move entry into other context', inject(function(renderer, boxedContext) {

        // given
        const innerRow = getRows(renderer, getNestedTable(renderer))[0];

        startDrag(innerRow);

        // when
        const isAllowed = dropOn(getRows(renderer)[0], 'bottom');

        // then
        expect(isAllowed).to.be.false;
        expect(boxedContext.getEntries(context)).to.eql([ temperatureEntry, nestedEntry ]);
      }));


      it('should NOT drag result', inject(function(renderer) {

        // when
        const rows = getRows(renderer, getNestedTable(renderer));

        // then
        expect(rows[rows.length - 1].querySelector('.boxed-context-entry-drag')).not.to.exist;
      }));

    });


    describe('new entry', function() {

      beforeEach(inject(function(boxedContext) {
        boxedContext.addEntry(context);
      }));


      it('should ask for expression type', inject(function(renderer) {

        // when
        const row = getLastRow(renderer);

        // then
        expect(getTypeSelect(row).value).to.eql('');
        expect(row.querySelector('.literal-expression')).not.to.exist;
      }));


      it('should show literal expression once picked', inject(function(renderer) {

        // when
        triggerChangeEvent(getTypeSelect(getLastRow(renderer)), 'dmn:LiteralExpression');

        // then
        const row = getLastRow(renderer);

        expect(getTypeSelect(row)).not.to.exist;
        expect(row.querySelector('.literal-expression')).to.exist;
      }));


      it('should show context once picked', inject(function(renderer) {

        // when
        triggerChangeEvent(getTypeSelect(getLastRow(renderer)), 'dmn:Context');

        // then
        expect(getLastRow(renderer).querySelector('.boxed-context')).to.exist;
      }));

    });

  });

});


// helpers //////////////////////

function getVariableNames(variableResolver, element) {
  return variableResolver.getVariables(element).map(variable => variable.name);
}

function getResultVariable(boxedContext, variableResolver, context, name) {
  const resultValue = boxedContext.getValue(boxedContext.getResultEntry(context));

  return variableResolver.getVariables(resultValue).find(variable => variable.name === name);
}

function getRows(renderer, table = renderer.getContainer().querySelector('.boxed-context')) {
  return table.querySelectorAll(':scope > tbody > .boxed-context-entry');
}

function getLastRow(renderer) {
  const rows = getRows(renderer);

  return rows[rows.length - 1];
}

function getNestedRow(renderer) {
  return getRows(renderer)[1];
}

function getNestedTable(renderer) {
  return getNestedRow(renderer).querySelector('.boxed-context');
}

function getNameCell(row) {
  return row.querySelector(':scope > .boxed-context-entry-name');
}

function getExpression(row) {
  return row.querySelector(':scope > .boxed-context-entry-value .literal-expression');
}

function getEntryEditor(renderer) {
  return renderer.getContainer().querySelector('.context-menu .context-entry-edit');
}

function getTypeSelect(row) {
  return row.querySelector(':scope > .boxed-context-entry-value > .boxed-context-type-select select');
}

function triggerDragEvent(element, type, clientY = 0) {
  const event = new Event(type, { bubbles: true, cancelable: true });

  Object.defineProperty(event, 'clientY', { value: clientY });

  return element.dispatchEvent(event);
}

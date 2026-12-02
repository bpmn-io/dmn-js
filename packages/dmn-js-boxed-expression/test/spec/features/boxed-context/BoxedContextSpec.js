import { expect } from 'chai';

import { bootstrapViewer, inject } from 'test/helper';

import boxedContextXML from './boxed-context.dmn';


describe('BoxedContext', function() {

  beforeEach(bootstrapViewer(boxedContextXML));

  let context, temperatureEntry, nestedContext;

  beforeEach(inject(function(viewer) {
    context = viewer.getRootElement().get('decisionLogic');

    temperatureEntry = context.get('contextEntry')[0];
    nestedContext = context.get('contextEntry')[1].get('value');
  }));


  describe('#getEntries', function() {

    it('should retrieve entries', inject(function(boxedContext) {

      // when
      const entries = boxedContext.getEntries(context);

      // then
      expect(entries).to.have.lengthOf(2);
    }));

  });


  describe('#getName', function() {

    it('should retrieve name', inject(function(boxedContext) {

      // when
      const name = boxedContext.getName(temperatureEntry);

      // then
      expect(name).to.eql('temperature');
    }));

  });


  describe('#getType', function() {

    it('should retrieve type', inject(function(boxedContext) {

      // when
      const type = boxedContext.getType(temperatureEntry);

      // then
      expect(type).to.eql('number');
    }));

  });


  describe('#getValue', function() {

    it('should retrieve expression', inject(function(boxedContext) {

      // when
      const value = boxedContext.getValue(temperatureEntry);

      // then
      expect(value).to.have.property('text', '21');
    }));

  });


  describe('#getResultEntry', function() {

    it('should retrieve last entry without variable', inject(function(boxedContext) {

      // when
      const resultEntry = boxedContext.getResultEntry(nestedContext);

      // then
      expect(resultEntry).to.equal(nestedContext.get('contextEntry')[1]);
      expect(boxedContext.isResultEntry(nestedContext, resultEntry)).to.be.true;
    }));


    it('should retrieve none if last entry has variable', inject(function(boxedContext) {

      // when
      const resultEntry = boxedContext.getResultEntry(context);

      // then
      expect(resultEntry).not.to.exist;
    }));

  });


  describe('#isDuplicateName', function() {

    it('should detect name of other entry', inject(function(boxedContext) {

      // when
      const isDuplicate = boxedContext.isDuplicateName(context, temperatureEntry, ' nested ');

      // then
      expect(isDuplicate).to.be.true;
    }));


    it('should accept own and empty name', inject(function(boxedContext) {

      // when
      const isOwnDuplicate = boxedContext.isDuplicateName(context, temperatureEntry, 'temperature');
      const isEmptyDuplicate = boxedContext.isDuplicateName(context, temperatureEntry, '');

      // then
      expect(isOwnDuplicate).to.be.false;
      expect(isEmptyDuplicate).to.be.false;
    }));

  });


  describe('rendering', function() {

    it('should render entries with names and types', inject(function(renderer) {

      // when
      const rows = renderer.getContainer().querySelectorAll('.boxed-context-entry');

      // then
      expect(Array.from(rows, getName)).to.eql([ 'temperature', 'nested', 'inner', 'Result' ]);
      expect(Array.from(rows, getType)).to.eql([ 'number', 'Any', 'string', undefined ]);
    }));


    it('should render nested context inside its entry', inject(function(renderer) {

      // when
      const nestedTable = renderer.getContainer()
        .querySelector('.boxed-context-entry-value > .boxed-context');

      // then
      expect(nestedTable).to.exist;
    }));


    it('should render result entry', inject(function(renderer) {

      // when
      const resultRow = renderer.getContainer().querySelector('.boxed-context-result');

      // then
      expect(resultRow.querySelector('.boxed-context-result-label').textContent).to.eql('Result');
      expect(resultRow.querySelector('.boxed-context-entry-value').textContent).to.eql('inner');
    }));

  });

});


// helpers //////////////////////

function getName(row) {
  return row.querySelector('.boxed-context-entry-name-content').textContent;
}

function getType(row) {
  const type = row.querySelector('.boxed-context-entry-type');

  return type ? type.textContent : undefined;
}

import ElementLogicEditor from './ElementLogicEditor';
import ElementLogicRenderer from './ElementLogicRenderer';
import ElementLogicSelector from './components/ElementLogicSelector';

export default {
  __init__: [ 'elementLogicRenderer', 'elementLogicSelector' ],
  elementLogic: [ 'type', ElementLogicEditor ],
  elementLogicRenderer: [ 'type', ElementLogicRenderer ],
  elementLogicSelector: [ 'type', ElementLogicSelector ]
};

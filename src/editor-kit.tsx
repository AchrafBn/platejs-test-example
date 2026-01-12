
import {type Value, TrailingBlockPlugin} from 'platejs';
import {type TPlateEditor, useEditorRef} from 'platejs/react';

import {BaseAlignKit} from './components/editor/plugins/align-base-kit';
import {BasicBlocksKit} from './components/editor/plugins/basic-blocks-kit';
import {BasicMarksKit} from './components/editor/plugins/basic-marks-kit';



import {FixedToolbarKit} from './components/editor/plugins/fixed-toolbar-kit';

import {LinkKit} from './components/editor/plugins/link-kit';
import {MediaKit} from './components/editor/plugins/media-kit';
import {DndKit} from './components/editor/plugins/dnd-kit';

export const EditorKit = [
    // Elements
    ...BasicBlocksKit,

    ...MediaKit,

    ...LinkKit,

    // Marks
    ...BasicMarksKit,

    // Block Style
    ...BaseAlignKit,


    TrailingBlockPlugin,
    ...DndKit,
    // UI
    ...FixedToolbarKit,

];

export type MyEditor = TPlateEditor<Value, (typeof EditorKit)[number]>;

export const useEditor = () => useEditorRef<MyEditor>();

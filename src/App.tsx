
import {
  Plate,
  createPlateEditor,
} from 'platejs/react';

import {Editor, EditorContainer} from '@/components/ui/editor';
import {EditorKit} from './editor-kit';
import {MarkdownPlugin} from '@platejs/markdown';
import {MarkdownKit} from './components/editor/plugins/markdown-kit';

const initialValue = `# Hello World!

`;
export default function App() {
  const editor = createPlateEditor({
    plugins: [
      ...EditorKit,
      ...MarkdownKit,
    ],
    value: (editor) =>
      editor.getApi(MarkdownPlugin).markdown.deserialize(initialValue),
  });

  return (
    <Plate editor={editor}>
      <EditorContainer>
        <Editor placeholder="Type your amazing content here..." />
      </EditorContainer>
    </Plate>
  );
}

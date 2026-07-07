import React, { useEffect, useRef } from 'react';
import { LuBold, LuItalic, LuUnderline, LuList, LuListOrdered, LuHeading2 } from 'react-icons/lu';

const RichTextEditor = ({ value, onChange }) => {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exec = (command, arg = null) => {
    document.execCommand(command, false, arg);
    editorRef.current?.focus();
    onChange(editorRef.current?.innerHTML || '');
  };

  const toolbarBtn = (icon, command, arg, label) => {
    const Icon = icon;
    return (
      <button
        type="button"
        title={label}
        onClick={() => exec(command, arg)}
        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        <Icon size={15} />
      </button>
    );
  };

  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
      <div className="flex items-center gap-1 border-b border-slate-200 bg-slate-50 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-800">
        {toolbarBtn(LuBold, 'bold', null, 'Bold')}
        {toolbarBtn(LuItalic, 'italic', null, 'Italic')}
        {toolbarBtn(LuUnderline, 'underline', null, 'Underline')}
        <span className="mx-1 h-4 w-px bg-slate-300 dark:bg-slate-600" />
        {toolbarBtn(LuHeading2, 'formatBlock', 'H3', 'Heading')}
        {toolbarBtn(LuList, 'insertUnorderedList', null, 'Bullet list')}
        {toolbarBtn(LuListOrdered, 'insertOrderedList', null, 'Numbered list')}
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        className="prose prose-sm max-w-none min-h-[160px] px-3 py-2.5 text-sm text-slate-700 focus:outline-none dark:text-slate-200 [&_h3]:text-base [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
        style={{ minHeight: 160 }}
      />
    </div>
  );
};

export default RichTextEditor;

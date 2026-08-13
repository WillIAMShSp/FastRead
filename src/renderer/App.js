import React from "react";
import useTextInputModal from "../Components/TextInputModal";
export default function App({ createNotebook }) {
  const { confirm, TextInputModal } = useTextInputModal();

  const handleCreate = async () => {
    const notebookName = await confirm(
      "Please insert the name of your new notebook",
    );
    console.log(notebookName, " notebook should be created");
    if (notebookName) {
      await window.filesystem.createNotebook(notebookName);
    }
  };

  return (
    <>
      <div>
        <h1>Hi!</h1>

        <button onClick={handleCreate}>Create Notebook</button>
        {TextInputModal}
      </div>
    </>
  );
}
